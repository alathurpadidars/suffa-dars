import { Account } from '@suffa/contracts/account';
import { Enrolment } from '@suffa/contracts/admissions';
import type { Course } from '@suffa/contracts/catalogue';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { catalogue, enrol, enrolRequest, readyStudent } from '../../../test/admissions';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';

const { auditLogs, enrolments } = schema;

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
let courses: Record<string, Course>;

beforeEach(async () => {
  // 22 Dec 2026: before the seed's first class day (8 Feb 2027), whenever the tests run.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-22T10:00:00Z'));
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  app = await buildTestApp({ db });
  courses = await catalogue(app);
});
afterEach(async () => {
  vi.useRealTimers();
  await app.close();
  await close();
});

const men = () => courses.men as Course;
const women = () => courses.women as Course;

async function accountId(headers: Record<string, string>): Promise<string> {
  const res = await app.inject({ method: 'GET', url: '/v1/me/account', headers });
  return Account.parse(res.json()).id;
}

const byHand = (staff: string | null, payload: Record<string, unknown>) =>
  app.inject({
    method: 'POST',
    url: '/v1/admin/enrolments',
    headers: staff ? signedInAs(staff) : {},
    payload,
  });

const REASON = 'Paid ₹500 by UPI to ADSA on 22 Dec, reference 123456';

describe('POST /v1/admin/enrolments (enrol by hand)', () => {
  it('lets finance staff enrol a student, active at once, with the reason in the audit log', async () => {
    const student = await readyStudent(app, 'upi-man', 'male');
    const userId = await accountId(student);
    const res = await byHand('demo-finance', {
      ...enrolRequest(men(), 3),
      userId,
      source: 'manual',
      reason: REASON,
    });
    expect(res.statusCode).toBe(201);
    const enrolment = Enrolment.parse(res.json());
    expect(enrolment).toMatchObject({
      status: 'active',
      source: 'manual',
      access: 'active',
      plan: { months: 3, priceMinor: 50000 },
      // Paid before classes: 3 months from the first class day, 8 Feb (D-20).
      accessUntil: '2027-05-07T18:30:00.000Z',
    });
    expect(enrolment.activatedAt).not.toBeNull();

    const [audit] = await db.select().from(auditLogs).where(eq(auditLogs.entityId, enrolment.id));
    expect(audit).toMatchObject({
      action: 'enrolment.created_by_hand',
      entityType: 'enrolment',
      meta: { reason: REASON, source: 'manual', studentId: userId, course: 'men', months: 3 },
    });
    expect(audit?.actorUserId).toBe(await accountId(signedInAs('demo-finance')));
    expect(audit?.track).toBe('men');

    // The student sees it as their own.
    const mine = await app.inject({ method: 'GET', url: '/v1/me/enrolments', headers: student });
    expect(mine.json().items[0]).toMatchObject({ id: enrolment.id, status: 'active' });
  });

  it('activates the student’s pending enrolment instead of making a second one', async () => {
    const student = await readyStudent(app, 'pending-man', 'male');
    const pending = await enrol(app, student, men(), 12);
    const res = await byHand('demo-admin', {
      ...enrolRequest(men(), 12),
      userId: await accountId(student),
      source: 'scholarship',
      reason: 'Free place agreed by the committee',
    });
    expect(res.statusCode).toBe(200);
    expect(Enrolment.parse(res.json())).toMatchObject({
      id: pending.id,
      status: 'active',
      source: 'scholarship',
    });
    expect(await db.$count(enrolments)).toBe(1);

    const again = await byHand('demo-admin', {
      ...enrolRequest(men(), 3),
      userId: await accountId(student),
      source: 'manual',
      reason: REASON,
    });
    expect(again.statusCode).toBe(409);
    expect(Problem.parse(again.json()).code).toBe('ALREADY_ENROLLED');
  });

  it('answers 401 signed out, and 403 for staff without enrolment.manage or a student', async () => {
    const student = await readyStudent(app, 'refused-man', 'male');
    const payload = {
      ...enrolRequest(men()),
      userId: await accountId(student),
      source: 'manual',
      reason: REASON,
    };
    expect((await byHand(null, payload)).statusCode).toBe(401);
    for (const uid of ['demo-support', 'demo-teacher', 'refused-man']) {
      const res = await byHand(uid, payload);
      expect(res.statusCode).toBe(403);
    }
    expect(await db.$count(enrolments)).toBe(0);
    expect(await db.$count(auditLogs)).toBe(0);
  });

  it('hides a women’s-track student from staff without the women’s-track permission (404)', async () => {
    const student = await readyStudent(app, 'upi-woman', 'female');
    const payload = {
      ...enrolRequest(women(), 6),
      userId: await accountId(student),
      source: 'manual',
      reason: REASON,
    };
    for (const uid of ['demo-finance', 'demo-admin']) {
      const res = await byHand(uid, payload);
      expect(res.statusCode).toBe(404);
    }
    expect(await db.$count(enrolments)).toBe(0);
    const allowed = await byHand('demo-super-admin', payload);
    expect(allowed.statusCode).toBe(201);
  });

  it('needs a reason, a real student with a profile, and the right track', async () => {
    const student = await readyStudent(app, 'checks-man', 'male');
    const userId = await accountId(student);
    const noReason = await byHand('demo-finance', {
      ...enrolRequest(men()),
      userId,
      source: 'manual',
      reason: '  ',
    });
    expect(noReason.statusCode).toBe(400);
    expect(Problem.parse(noReason.json()).errors).toEqual([{ field: 'reason', code: 'required' }]);

    const unknown = await byHand('demo-finance', {
      ...enrolRequest(men()),
      userId: '01890000-0000-7000-8000-000000000000',
      source: 'manual',
      reason: REASON,
    });
    expect(unknown.statusCode).toBe(404);

    const wrongTrack = await byHand('demo-super-admin', {
      ...enrolRequest(women()),
      userId,
      source: 'manual',
      reason: REASON,
    });
    expect(Problem.parse(wrongTrack.json()).code).toBe('WRONG_TRACK');

    // Signed in once, but never filled in the form: only staff who may see
    // records without a track can tell; they get 409 PROFILE_REQUIRED.
    const fresh = signedInAs('no-form-yet');
    const freshId = await accountId(fresh);
    const noForm = await byHand('demo-super-admin', {
      ...enrolRequest(men()),
      userId: freshId,
      source: 'manual',
      reason: REASON,
    });
    expect(Problem.parse(noForm.json()).code).toBe('PROFILE_REQUIRED');
    const hidden = await byHand('demo-finance', {
      ...enrolRequest(men()),
      userId: freshId,
      source: 'manual',
      reason: REASON,
    });
    expect(hidden.statusCode).toBe(404);
  });
});
