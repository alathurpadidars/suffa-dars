import { Enrolment, ListEnrolmentsResponse } from '@suffa/contracts/admissions';
import type { Course } from '@suffa/contracts/catalogue';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { catalogue, enrol, enrolRequest, POLICY, readyStudent } from '../../../test/admissions';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';

const { plans, batches, enrolments } = schema;

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
let courses: Record<string, Course>;

beforeEach(async () => {
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  app = await buildTestApp({ db });
  courses = await catalogue(app);
});
afterEach(async () => {
  await app.close();
  await close();
});

const post = (headers: Record<string, string>, payload: Record<string, unknown>) =>
  app.inject({ method: 'POST', url: '/v1/me/enrolments', headers, payload });
const list = (headers: Record<string, string>) =>
  app.inject({ method: 'GET', url: '/v1/me/enrolments', headers });
const men = () => courses.men as Course;
const women = () => courses.women as Course;

describe('POST /v1/me/enrolments', () => {
  it('answers 401 when signed out', async () => {
    expect((await post({}, enrolRequest(men()))).statusCode).toBe(401);
    expect((await list({})).statusCode).toBe(401);
  });

  it('creates an enrolment waiting for payment, at the plan’s price, in the open batch', async () => {
    const headers = await readyStudent(app, 'new-man', 'male');
    const res = await post(headers, enrolRequest(men(), 6));
    expect(res.statusCode).toBe(201);
    expect(res.headers['cache-control']).toBe('no-store');
    const enrolment = Enrolment.parse(res.json());
    expect(enrolment).toMatchObject({
      course: { code: 'men' },
      batch: { code: 'men-1448', startsOn: '2027-02-08' },
      plan: { months: 6, priceMinor: 89900, listPriceMinor: 100000, currency: 'INR' },
      status: 'pending_payment',
      source: 'paid',
      access: 'payment_due',
      accessUntil: null,
      activatedAt: null,
    });
    expect(Number.isInteger(enrolment.plan.priceMinor)).toBe(true);
    expect(enrolment.subjects.map((subject) => subject.code).sort()).toEqual(['FIQH', 'TASAWWUF']);

    const mine = ListEnrolmentsResponse.parse((await list(headers)).json());
    expect(mine.items.map((item) => item.id)).toEqual([enrolment.id]);
    // Another student sees only their own.
    const other = await readyStudent(app, 'other-man', 'male');
    expect(ListEnrolmentsResponse.parse((await list(other)).json()).items).toEqual([]);
  });

  it('lets a student choose one subject only, at the same fee', async () => {
    const headers = await readyStudent(app, 'one-subject', 'female');
    const fiqh = women().subjects.find((subject) => subject.code === 'FIQH');
    const res = await post(headers, { ...enrolRequest(women(), 12), subjectIds: [fiqh?.id] });
    const enrolment = Enrolment.parse(res.json());
    expect(enrolment.subjects.map((subject) => subject.code)).toEqual(['FIQH']);
    expect(enrolment.plan.priceMinor).toBe(169900);
  });

  it('needs the sign-up form, then the privacy policy: 409 PROFILE_REQUIRED, CONSENT_REQUIRED', async () => {
    const fresh = signedInAs('no-profile');
    const noProfile = await post(fresh, enrolRequest(men()));
    expect(noProfile.statusCode).toBe(409);
    expect(Problem.parse(noProfile.json()).code).toBe('PROFILE_REQUIRED');

    // The demo student has a profile but has not agreed to the policy.
    const demo = signedInAs('demo-student-men');
    const noConsent = await post(demo, enrolRequest(men()));
    expect(Problem.parse(noConsent.json()).code).toBe('CONSENT_REQUIRED');
    await app.inject({ method: 'POST', url: '/v1/me/consents', headers: demo, payload: POLICY });
    expect((await post(demo, enrolRequest(men()))).statusCode).toBe(201);
  });

  it('refuses the other track’s course with 400 WRONG_TRACK', async () => {
    const man = await readyStudent(app, 'track-man', 'male');
    const woman = await readyStudent(app, 'track-woman', 'female');
    for (const [headers, course] of [
      [man, women()],
      [woman, men()],
    ] as const) {
      const res = await post(headers, enrolRequest(course));
      expect(res.statusCode).toBe(400);
      const problem = Problem.parse(res.json());
      expect(problem.code).toBe('WRONG_TRACK');
      expect(problem.errors).toEqual([{ field: 'courseId', code: 'wrong_track' }]);
    }
    expect(await db.$count(enrolments)).toBe(0);
  });

  it('refuses a retired plan, or a plan of another course', async () => {
    const headers = await readyStudent(app, 'plan-man', 'male');
    const request = enrolRequest(men(), 3);
    await db.update(plans).set({ status: 'retired' }).where(eq(plans.id, request.planId));
    const retired = await post(headers, request);
    expect(retired.statusCode).toBe(400);
    expect(Problem.parse(retired.json()).errors).toEqual([{ field: 'planId', code: 'invalid' }]);

    const otherCourse = await post(headers, {
      ...enrolRequest(men(), 6),
      planId: enrolRequest(women(), 6).planId,
    });
    expect(Problem.parse(otherCourse.json()).errors).toEqual([
      { field: 'planId', code: 'invalid' },
    ]);
  });

  it('answers 409 FREE_COURSE for Tahseen: free courses need no enrolment', async () => {
    const headers = await readyStudent(app, 'free-man', 'male');
    const tahseen = courses.tahseen as Course;
    const res = await post(headers, {
      courseId: tahseen.id,
      planId: enrolRequest(men()).planId,
      subjectIds: tahseen.subjects.map((subject) => subject.id),
    });
    expect(res.statusCode).toBe(409);
    expect(Problem.parse(res.json()).code).toBe('FREE_COURSE');
  });

  it('refuses subjects the course does not teach, repeated or none, and unknown courses', async () => {
    const headers = await readyStudent(app, 'subject-man', 'male');
    const tahseenSubject = (courses.tahseen as Course).subjects[0]?.id;
    const cases = [
      { ...enrolRequest(men()), subjectIds: [tahseenSubject] },
      { ...enrolRequest(men()), subjectIds: [men().subjects[0]?.id, men().subjects[0]?.id] },
      { ...enrolRequest(men()), subjectIds: [] },
    ];
    for (const payload of cases) {
      const res = await post(headers, payload);
      expect(res.statusCode).toBe(400);
      expect(Problem.parse(res.json()).errors?.[0]?.field).toBe('subjectIds');
    }
    const unknown = await post(headers, {
      ...enrolRequest(men()),
      courseId: '01890000-0000-7000-8000-000000000000',
    });
    expect(Problem.parse(unknown.json()).errors).toEqual([{ field: 'courseId', code: 'invalid' }]);
  });

  it('answers 409 ADMISSIONS_CLOSED when no batch is taking admissions', async () => {
    const headers = await readyStudent(app, 'late-man', 'male');
    await db.update(batches).set({ status: 'running' }).where(eq(batches.code, 'men-1448'));
    const res = await post(headers, enrolRequest(men()));
    expect(res.statusCode).toBe(409);
    expect(Problem.parse(res.json()).code).toBe('ADMISSIONS_CLOSED');
  });

  it('changes the choice before payment, but refuses a second place once active', async () => {
    const headers = await readyStudent(app, 'change-man', 'male');
    const first = await enrol(app, headers, men(), 3);
    const changed = await post(headers, enrolRequest(men(), 12));
    expect(changed.statusCode).toBe(200);
    expect(Enrolment.parse(changed.json())).toMatchObject({ id: first.id, plan: { months: 12 } });
    expect(await db.$count(enrolments)).toBe(1);

    await db
      .update(enrolments)
      .set({ status: 'active', activatedAt: new Date() })
      .where(eq(enrolments.id, first.id));
    const again = await post(headers, enrolRequest(men(), 3));
    expect(again.statusCode).toBe(409);
    expect(Problem.parse(again.json()).code).toBe('ALREADY_ENROLLED');
  });

  it('shows titles in the language asked for', async () => {
    const headers = await readyStudent(app, 'lang-man', 'male');
    await enrol(app, headers, men());
    const res = await app.inject({
      method: 'GET',
      url: '/v1/me/enrolments',
      headers: { ...headers, 'accept-language': 'en' },
    });
    expect(ListEnrolmentsResponse.parse(res.json()).items[0]?.course.title).toBe("Men's course");
    expect(res.headers.vary).toContain('Accept-Language');
  });
});
