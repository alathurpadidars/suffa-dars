import { and, asc, eq } from 'drizzle-orm';
import type { Db } from '../client';
import {
  auditLogs,
  batches,
  consents,
  courseSubjects,
  courses,
  enrolmentSubjects,
  enrolments,
  payments,
  plans,
  users,
} from '../schema';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

// DEVELOPMENT ONLY: made-up students at every step of the admission, so each
// screen (#36-#39) has something to show on the shared dev database. Never
// production (AGENTS.md rule 3), and not in the tests' database.
//
// Names are "Demo student NN"; phone numbers +91 00000 002NN cannot belong to
// anyone; `.test` addresses can never receive email. Receipts are numbered
// SUFFA-DEMO-NN, so they never take a real receipt number.

/** Where each demo student is in the admission. */
type Step =
  | 'signed_up' // signed in, form not filled in
  | 'profile' // form filled in and privacy policy accepted, not enrolled
  | 'waiting' // enrolled, payment started in Razorpay Checkout, not confirmed
  | 'failed' // enrolled, the payment failed
  | 'paid' // paid with Razorpay: active
  | 'manual' // enrolled by hand after a bank transfer: active
  | 'scholarship'; // a free place given by staff: active

export type DemoStudent = {
  n: number;
  gender: 'male' | 'female' | null;
  step: Step;
  months?: 3 | 6 | 12;
};

export const DEMO_STUDENTS: readonly DemoStudent[] = [
  { n: 1, gender: 'male', step: 'profile' },
  { n: 2, gender: 'male', step: 'waiting', months: 3 },
  { n: 3, gender: 'male', step: 'paid', months: 6 },
  { n: 4, gender: 'male', step: 'manual', months: 12 },
  { n: 5, gender: 'female', step: 'failed', months: 3 },
  { n: 6, gender: 'female', step: 'paid', months: 12 },
  { n: 7, gender: 'female', step: 'scholarship', months: 6 },
  { n: 8, gender: null, step: 'signed_up' },
];

const two = (n: number) => String(n).padStart(2, '0');
export const demoStudentUid = (n: number) => `demo-student-${two(n)}`;
export const demoStudentPhone = (n: number) => `+9100000002${two(n)}`;

/** The privacy policy version the demo students accepted (apps/api users/policies.ts). */
const POLICY_VERSION = '2026-12-21';
const PAID_AT = new Date('2026-12-17T06:30:00Z');

/** Paid months count from the batch's first class day, midnight in India (D-20). */
function accessUntil(startsOn: string, months: number): Date {
  const [y, m, d] = startsOn.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1 + months, d) - 5.5 * 60 * 60 * 1000);
}

/**
 * Adds the demo students that are missing. A student already in the database
 * (by Firebase id) is left exactly as it is, so running the seed again never
 * undoes what someone did with them.
 */
export async function seedDemoAdmissions(tx: Tx, staffUserId: string | null) {
  for (const student of DEMO_STUDENTS) {
    const uid = demoStudentUid(student.n);
    const [existing] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.firebaseUid, uid));
    if (existing) continue;

    const filledIn = student.step !== 'signed_up';
    const [user] = await tx
      .insert(users)
      .values({
        firebaseUid: uid,
        phoneE164: demoStudentPhone(student.n),
        email: `student${two(student.n)}@suffa.test`,
        ...(filledIn && {
          displayName: `Demo student ${two(student.n)}`,
          gender: student.gender,
          country: 'IN',
          state: 'Kerala',
          district: 'Malappuram',
          place: 'Demo place',
        }),
      })
      .returning({ id: users.id, track: users.track });
    if (!user) throw new Error(`Could not save demo student ${uid}`);
    if (!filledIn) continue;
    await tx
      .insert(consents)
      .values({ userId: user.id, policy: 'privacy_policy', version: POLICY_VERSION });
    if (student.step === 'profile' || !student.months || !user.track) continue;

    const track = user.track as 'men' | 'women';
    const [course] = await tx.select().from(courses).where(eq(courses.code, track));
    if (!course) throw new Error(`The ${track} course is missing: seed the catalogue first`);
    const [batch] = await tx
      .select()
      .from(batches)
      .where(eq(batches.courseId, course.id))
      .orderBy(asc(batches.startsOn));
    const [plan] = await tx
      .select()
      .from(plans)
      .where(
        and(
          eq(plans.courseId, course.id),
          eq(plans.months, student.months),
          eq(plans.status, 'active'),
        ),
      );
    if (!batch || !plan)
      throw new Error(`The ${track} course has no batch or ${student.months}-month plan`);

    const active = ['paid', 'manual', 'scholarship'].includes(student.step);
    const source =
      student.step === 'manual' || student.step === 'scholarship' ? student.step : 'paid';
    const [enrolment] = await tx
      .insert(enrolments)
      .values({
        userId: user.id,
        courseId: course.id,
        batchId: batch.id,
        planId: plan.id,
        track,
        source,
        status: active ? 'active' : 'pending_payment',
        accessUntil: active ? accessUntil(batch.startsOn, student.months) : null,
        activatedAt: active ? PAID_AT : null,
      })
      .returning({ id: enrolments.id });
    if (!enrolment) throw new Error(`Could not enrol demo student ${uid}`);
    const subjectRows = await tx
      .select({ subjectId: courseSubjects.subjectId })
      .from(courseSubjects)
      .where(eq(courseSubjects.courseId, course.id));
    await tx
      .insert(enrolmentSubjects)
      .values(subjectRows.map((row) => ({ enrolmentId: enrolment.id, subjectId: row.subjectId })));

    if (student.step === 'waiting' || student.step === 'failed' || student.step === 'paid') {
      const paid = student.step === 'paid';
      await tx.insert(payments).values({
        userId: user.id,
        enrolmentId: enrolment.id,
        courseId: course.id,
        planId: plan.id,
        track,
        amountMinor: plan.priceMinor,
        provider: 'razorpay',
        status: paid ? 'paid' : student.step === 'failed' ? 'failed' : 'pending',
        providerOrderId: `order_demo_${two(student.n)}`,
        ...(paid && {
          method: 'upi',
          providerPaymentId: `pay_demo_${two(student.n)}`,
          paidAt: PAID_AT,
          receiptNo: `SUFFA-DEMO-${two(student.n)}`,
        }),
      });
    } else {
      await tx.insert(auditLogs).values({
        actorUserId: staffUserId,
        action: 'enrolment.created_by_hand',
        entityType: 'enrolment',
        entityId: enrolment.id,
        track,
        meta: {
          source,
          reason:
            source === 'manual'
              ? 'Demo: paid by bank transfer, reference DEMO-0001'
              : 'Demo: free place',
        },
      });
    }
  }
}
