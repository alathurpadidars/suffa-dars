import { type Db, schema } from '@suffa/db';
import { recordAudit } from '../../core/audit';
import { ApiProblem, CoreCode, isUniqueViolation } from '../../core/errors';
import type { Locale } from '../../core/locale';
import { toPage } from '../../core/paging';
import { can, type RequestUser, requireSignedIn } from '../../core/permissions';
import { assertTrackVisible, trackFilter } from '../../core/track';
import { type CourseFacts, getCourseFacts } from '../courses';
import { getEnrolmentReadiness, getPeople } from '../users';
import { accessOf, accessUntilAfterPayment } from './access';
import {
  activateEnrolment,
  type EnrolmentWithSubjects,
  extendEnrolment,
  findEnrolment,
  findEnrolmentWithSubjects,
  findLiveEnrolment,
  insertEnrolment,
  listEnrolmentsForStaff as listEnrolmentsForStaffRows,
  listEnrolmentsOfUser,
  updatePendingEnrolment,
} from './repository';
import {
  AdmissionsProblemCode,
  type CreateEnrolmentRequest,
  type EnrolByHandRequest,
  type Enrolment,
  type EnrolmentSource,
  type EnrolmentStatus,
  type ListStaffEnrolmentsQuery,
  type StaffEnrolmentPage,
} from './schemas';

const { enrolments } = schema;

const fieldProblem = (field: string, code = 'invalid') =>
  new ApiProblem({
    status: 400,
    code: CoreCode.validationFailed,
    title: 'Some fields are not valid',
    errors: [{ field, code }],
  });

const conflict = (code: string, title: string, detail?: string) =>
  new ApiProblem({ status: 409, code, title, detail });

type Choice = Pick<CreateEnrolmentRequest, 'courseId' | 'planId' | 'subjectIds'>;
type Offer = { plan: CourseFacts['plans'][number]; batch: CourseFacts['batches'][number] };

/**
 * Checks a choice of course, plan and subjects for a student of `track`, and
 * finds the batch to join: the first one in one of `batchStatuses`.
 */
function checkChoice(
  course: CourseFacts | undefined,
  track: 'men' | 'women',
  input: Choice,
  batchStatuses: readonly string[],
): asserts course is CourseFacts {
  if (!course?.published) throw fieldProblem('courseId');
  if (course.isFree) {
    throw conflict(
      AdmissionsProblemCode.freeCourse,
      'This course is free',
      'Free courses need no enrolment: they open for everyone who is signed in.',
    );
  }
  if (course.audience !== track) {
    throw new ApiProblem({
      status: 400,
      code: AdmissionsProblemCode.wrongTrack,
      title: 'This course is for the other track',
      errors: [{ field: 'courseId', code: 'wrong_track' }],
    });
  }
  if (!course.plans.find((p) => p.id === input.planId)?.active) throw fieldProblem('planId');
  const offered = new Set(course.subjects.map((subject) => subject.id));
  if (!input.subjectIds.every((id) => offered.has(id))) throw fieldProblem('subjectIds');
  if (!batchStatuses.some((status) => course.batches.some((b) => b.status === status))) {
    throw conflict(AdmissionsProblemCode.admissionsClosed, 'Admissions are closed for this course');
  }
}

/** The plan and batch of a checked choice. */
function offerOf(course: CourseFacts, input: Choice, batchStatuses: readonly string[]): Offer {
  const plan = course.plans.find((p) => p.id === input.planId);
  const batch = batchStatuses
    .map((status) => course.batches.find((b) => b.status === status))
    .find((found) => found !== undefined);
  if (!plan || !batch) throw new Error('offerOf() needs a choice checked by checkChoice()');
  return { plan, batch };
}

/** Maps a row to the contract, with the course facts in the request's language. */
export function toEnrolment(
  row: EnrolmentWithSubjects,
  course: CourseFacts,
  now: Date = new Date(),
): Enrolment {
  const batch = course.batches.find((b) => b.id === row.batchId);
  const plan = course.plans.find((p) => p.id === row.planId);
  if (!batch || !plan) throw new Error(`Enrolment ${row.id} points at a missing batch or plan`);
  const status = row.status as EnrolmentStatus;
  return {
    id: row.id,
    course: { id: course.id, code: course.code, title: course.title },
    batch: { id: batch.id, code: batch.code, startsOn: batch.startsOn },
    subjects: course.subjects.filter((subject) => row.subjectIds.includes(subject.id)),
    plan: {
      id: plan.id,
      months: plan.months,
      priceMinor: plan.priceMinor,
      listPriceMinor: plan.listPriceMinor,
      currency: plan.currency,
    },
    status,
    source: row.source as EnrolmentSource,
    access: accessOf(status, row.accessUntil, now),
    accessUntil: row.accessUntil?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    activatedAt: row.activatedAt?.toISOString() ?? null,
  };
}

/**
 * A student chooses a paid course, a package (its subjects) and a plan. The
 * answer is an enrolment waiting for payment, in the batch that is taking
 * admissions. The price comes from the plan in the database, never from the
 * client. A student who changes their mind before paying gets the same
 * enrolment with the new choice (`created: false`).
 *
 * Anyone signed in may enrol themselves, so there is no can() check; the
 * rules are the profile, the consent and the track.
 */
export async function createMyEnrolment(
  db: Db,
  user: RequestUser | null,
  input: CreateEnrolmentRequest,
  locale: Locale,
): Promise<{ enrolment: Enrolment; created: boolean }> {
  requireSignedIn(user);
  if (user.status !== 'active') throw ApiProblem.forbidden('This account is suspended.');

  const ready = await getEnrolmentReadiness(db, user.id);
  if (!ready.profileComplete || ready.track === null) {
    throw conflict(AdmissionsProblemCode.profileRequired, 'Fill in your details first');
  }
  if (!ready.policyAccepted) {
    throw conflict(AdmissionsProblemCode.consentRequired, 'Agree to the privacy policy first');
  }

  const course = (await getCourseFacts(db, [input.courseId], locale)).get(input.courseId);
  checkChoice(course, ready.track, input, ['admissions_open']);
  const { plan, batch } = offerOf(course, input, ['admissions_open']);

  const alreadyEnrolled = () =>
    conflict(AdmissionsProblemCode.alreadyEnrolled, 'You already have a place in this course');
  const existing = await findLiveEnrolment(db, user.id, course.id);
  if (existing && existing.status !== 'pending_payment') throw alreadyEnrolled();

  let row: EnrolmentWithSubjects | undefined;
  try {
    row = existing
      ? await updatePendingEnrolment(
          db,
          existing.id,
          { batchId: batch.id, planId: plan.id },
          input.subjectIds,
        )
      : await insertEnrolment(
          db,
          {
            userId: user.id,
            courseId: course.id,
            batchId: batch.id,
            planId: plan.id,
            track: course.audience as 'men' | 'women',
          },
          input.subjectIds,
        );
  } catch (err) {
    // Another request enrolled this person in this course a moment before.
    if (isUniqueViolation(err)) throw alreadyEnrolled();
    throw err;
  }
  // The payment was confirmed between reading and updating.
  if (!row) throw alreadyEnrolled();
  return { enrolment: toEnrolment(row, course), created: !existing };
}

/** The signed-in student's own enrolments, newest first. */
export async function listMyEnrolments(
  db: Db,
  user: RequestUser | null,
  locale: Locale,
): Promise<Enrolment[]> {
  requireSignedIn(user);
  const rows = await listEnrolmentsOfUser(db, user.id);
  const courses = await getCourseFacts(
    db,
    rows.map((row) => row.courseId),
    locale,
  );
  return rows.map((row) => {
    const course = courses.get(row.courseId);
    if (!course) throw new Error(`Enrolment ${row.id} points at a missing course`);
    return toEnrolment(row, course);
  });
}

// ---- Staff: enrol by hand (#32) ------------------------------------------------

/** Staff may also enrol late joiners, once classes have started. */
const STAFF_BATCH_STATUSES = ['admissions_open', 'running'] as const;

/**
 * Staff enrol a student who paid ADSA directly (bank transfer, UPI), or give a
 * free place, when Razorpay is not an option. The place is active at once,
 * with its paid months counted as for a payment made now (D-20). A pending
 * enrolment of the student in the course is activated instead of a new one.
 * The reason goes to the audit log in the same transaction.
 */
export async function enrolByHand(
  db: Db,
  staff: RequestUser | null,
  input: EnrolByHandRequest,
  context: { ip: string | null; locale: Locale },
  now: Date = new Date(),
): Promise<{ enrolment: Enrolment; created: boolean }> {
  can(staff, 'enrolment.manage', { courseId: input.courseId });
  const ready = await getEnrolmentReadiness(db, input.userId);
  if (!ready.exists) throw ApiProblem.notFound('No such student.');
  // A women's-track student is invisible to staff without women_track.view: 404.
  assertTrackVisible(staff, ready.track);
  if (!ready.profileComplete || ready.track === null) {
    throw conflict(
      AdmissionsProblemCode.profileRequired,
      'The student has not filled in their details',
      'Ask the student to sign in and fill in the form first.',
    );
  }

  const course = (await getCourseFacts(db, [input.courseId], context.locale)).get(input.courseId);
  checkChoice(course, ready.track, input, STAFF_BATCH_STATUSES);
  const { plan, batch } = offerOf(course, input, STAFF_BATCH_STATUSES);
  const alreadyEnrolled = () =>
    conflict(AdmissionsProblemCode.alreadyEnrolled, 'The student already has a place');
  const existing = await findLiveEnrolment(db, input.userId, course.id);
  if (existing && existing.status !== 'pending_payment') throw alreadyEnrolled();

  const accessUntil = accessUntilAfterPayment({
    batchStartsOn: batch.startsOn,
    paidAt: now,
    months: plan.months,
    currentAccessUntil: null,
  });
  let result: EnrolmentWithSubjects;
  try {
    result = await db.transaction(async (tx) => {
      const choice = { batchId: batch.id, planId: plan.id };
      const pending = existing
        ? await updatePendingEnrolment(tx, existing.id, choice, input.subjectIds)
        : await insertEnrolment(
            tx,
            { ...choice, userId: input.userId, courseId: course.id, track: ready.track as string },
            input.subjectIds,
          );
      if (!pending) throw alreadyEnrolled();
      const active = await activateEnrolment(tx, pending.id, {
        source: input.source,
        accessUntil,
        activatedAt: now,
      });
      if (!active) throw alreadyEnrolled();
      await recordAudit(tx, {
        actorUserId: staff.id,
        action: 'enrolment.created_by_hand',
        entityType: 'enrolment',
        entityId: active.id,
        ip: context.ip,
        track: ready.track,
        meta: {
          reason: input.reason,
          source: input.source,
          studentId: input.userId,
          course: course.code,
          months: plan.months,
          priceMinor: plan.priceMinor,
        },
      });
      return { ...active, subjectIds: pending.subjectIds };
    });
  } catch (err) {
    if (isUniqueViolation(err)) throw alreadyEnrolled();
    throw err;
  }
  return { enrolment: toEnrolment(result, course, now), created: !existing };
}

// ---- For the payments module (#31) --------------------------------------------

export type EnrolmentToPay = {
  enrolmentId: string;
  courseId: string;
  track: 'men' | 'women';
  course: { id: string; code: string; title: string };
  plan: CourseFacts['plans'][number];
};

/**
 * The signed-in student's own enrolment that waits for its first payment, with
 * its plan's price. 404 for anyone else's; 409 PAYMENT_NOT_DUE once it is
 * active (renewals come later); 409 PLAN_RETIRED when the plan's price changed.
 */
export async function getEnrolmentToPay(
  db: Db,
  userId: string,
  enrolmentId: string,
  locale: Locale,
): Promise<EnrolmentToPay> {
  const row = await findEnrolment(db, enrolmentId, userId);
  if (!row) {
    throw new ApiProblem({
      status: 404,
      code: AdmissionsProblemCode.enrolmentNotFound,
      title: 'No such enrolment',
    });
  }
  if (row.status !== 'pending_payment') {
    throw conflict(AdmissionsProblemCode.paymentNotDue, 'Nothing to pay for this enrolment now');
  }
  const course = (await getCourseFacts(db, [row.courseId], locale)).get(row.courseId);
  const plan = course?.plans.find((p) => p.id === row.planId);
  if (!course || !plan) throw new Error(`Enrolment ${row.id} points at a missing course or plan`);
  if (!plan.active) {
    throw conflict(
      AdmissionsProblemCode.planRetired,
      'This plan is no longer offered',
      'Choose a plan again.',
    );
  }
  return {
    enrolmentId: row.id,
    courseId: row.courseId,
    track: row.track as 'men' | 'women',
    course: { id: course.id, code: course.code, title: course.title },
    plan,
  };
}

/**
 * Razorpay confirmed a payment (its verified webhook, never the browser:
 * AGENTS.md rule 5). Call it inside the payments module's transaction. A
 * waiting enrolment turns active with the plan paid for ('activated'); a live
 * one gets the months added ('extended', D-20); 'ended': staff must look.
 */
export async function applyConfirmedPayment(
  db: Db,
  payment: { enrolmentId: string; planId: string; paidAt: Date },
): Promise<'activated' | 'extended' | 'ended'> {
  const row = await findEnrolment(db, payment.enrolmentId);
  if (!row || !['pending_payment', 'active', 'suspended'].includes(row.status)) return 'ended';
  const course = (await getCourseFacts(db, [row.courseId], 'en')).get(row.courseId);
  const plan = course?.plans.find((p) => p.id === payment.planId);
  const batch = course?.batches.find((b) => b.id === row.batchId);
  if (!plan || !batch) throw new Error(`Payment for enrolment ${row.id}: plan or batch missing`);
  const pending = row.status === 'pending_payment';
  const accessUntil = accessUntilAfterPayment({
    batchStartsOn: batch.startsOn,
    paidAt: payment.paidAt,
    months: plan.months,
    currentAccessUntil: pending ? null : row.accessUntil,
  });
  if (!pending) {
    await extendEnrolment(db, row.id, accessUntil);
    return 'extended';
  }
  const values = { source: 'paid', accessUntil, activatedAt: payment.paidAt, planId: plan.id };
  return (await activateEnrolment(db, row.id, values)) ? 'activated' : 'ended';
}

// ---- Staff: the enrolments list (#34) ----------------------------------------

/**
 * Staff with `student.view` list enrolments, newest first. Women's-track
 * enrolments appear only for staff with `women_track.view`, and showing them
 * writes an audit line (docs/02 §2).
 */
export async function listEnrolmentsForStaff(
  db: Db,
  staff: RequestUser | null,
  query: ListStaffEnrolmentsQuery,
  context: { ip: string | null; locale: Locale },
): Promise<StaffEnrolmentPage> {
  can(staff, 'student.view', query.courseId ? { courseId: query.courseId } : {});
  const found = await listEnrolmentsForStaffRows(db, query, trackFilter(enrolments.track, staff));
  const { rows, nextCursor } = toPage(found, query.limit);
  const women = rows.filter((row) => row.track === 'women').map((row) => row.id);
  if (women.length > 0) {
    await recordAudit(db, {
      actorUserId: staff.id,
      action: 'enrolment.list_viewed',
      entityType: 'enrolment',
      ip: context.ip,
      track: 'women',
      meta: { enrolmentIds: women },
    });
  }
  const courses = await getCourseFacts(
    db,
    rows.map((row) => row.courseId),
    context.locale,
  );
  const people = await getPeople(
    db,
    rows.map((row) => row.userId),
  );
  return {
    items: rows.map((row) => {
      const course = courses.get(row.courseId);
      if (!course) throw new Error(`Enrolment ${row.id} points at a missing course`);
      const student = people.get(row.userId);
      return {
        student: student ?? { id: row.userId, fullName: null, track: null },
        enrolment: toEnrolment(row, course),
      };
    }),
    nextCursor,
  };
}

/** An enrolment as its student sees it (for the welcome email, notifications module). */
export async function getEnrolmentFacts(
  db: Db,
  enrolmentId: string,
  locale: Locale,
): Promise<Enrolment | undefined> {
  const row = await findEnrolmentWithSubjects(db, enrolmentId);
  if (!row) return undefined;
  const course = (await getCourseFacts(db, [row.courseId], locale)).get(row.courseId);
  return course ? toEnrolment(row, course) : undefined;
}
