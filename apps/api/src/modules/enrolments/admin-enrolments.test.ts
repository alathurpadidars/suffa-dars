import { Account } from '@suffa/contracts/account';
import type { Course } from '@suffa/contracts/catalogue';
import { StaffEnrolmentPage } from '@suffa/contracts/staff';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { catalogue, enrol, enrolRequest, readyStudent } from '../../../test/admissions';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
let courses: Record<string, Course>;
const ids: Record<string, string> = {};

beforeAll(async () => {
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  app = await buildTestApp({ db });
  courses = await catalogue(app);
  const man = await readyStudent(app, 'enrolled-man', 'male');
  ids.manEnrolment = (await enrol(app, man, courses.men as Course)).id;
  const woman = await readyStudent(app, 'enrolled-woman', 'female');
  ids.womanEnrolment = (await enrol(app, woman, courses.women as Course)).id;
  const byHand = await readyStudent(app, 'enrolled-by-hand', 'male');
  const res = await app.inject({ method: 'GET', url: '/v1/me/account', headers: byHand });
  ids.byHandUser = Account.parse(res.json()).id;
  const done = await app.inject({
    method: 'POST',
    url: '/v1/admin/enrolments',
    headers: signedInAs('demo-finance'),
    payload: {
      ...enrolRequest(courses.men as Course, 12),
      userId: ids.byHandUser,
      source: 'scholarship',
      reason: 'Free place, committee decision',
    },
  });
  expect(done.statusCode).toBe(201);
  ids.byHandEnrolment = done.json().id;
});
afterAll(async () => {
  await app.close();
  await close();
});

const list = async (uid: string | null, query = '') => {
  const res = await app.inject({
    method: 'GET',
    url: `/v1/admin/enrolments${query}`,
    headers: uid ? signedInAs(uid) : {},
  });
  return res;
};
const enrolmentIds = async (uid: string, query = '') =>
  StaffEnrolmentPage.parse((await list(uid, query)).json()).items.map((item) => item.enrolment.id);

describe('GET /v1/admin/enrolments', () => {
  it('needs student.view', async () => {
    expect((await list(null)).statusCode).toBe(401);
    expect((await list('demo-student-men')).statusCode).toBe(403);
  });

  it('shows women’s-track enrolments only to permitted staff, and logs that read', async () => {
    expect(await enrolmentIds('demo-support')).toEqual([ids.byHandEnrolment, ids.manEnrolment]);
    const lines = () =>
      db
        .select()
        .from(schema.auditLogs)
        .where(eq(schema.auditLogs.action, 'enrolment.list_viewed'));
    expect(await lines()).toHaveLength(0);
    expect(await enrolmentIds('demo-support-women')).toEqual([
      ids.byHandEnrolment,
      ids.womanEnrolment,
      ids.manEnrolment,
    ]);
    const [line] = await lines();
    expect(line).toMatchObject({ track: 'women', meta: { enrolmentIds: [ids.womanEnrolment] } });
  });

  it('filters by status, course and person, with the student and course', async () => {
    const active = StaffEnrolmentPage.parse((await list('demo-finance', '?status=active')).json());
    expect(active.items).toHaveLength(1);
    expect(active.items[0]).toMatchObject({
      student: { id: ids.byHandUser, fullName: 'Test enrolled-by-hand', track: 'men' },
      enrolment: { source: 'scholarship', plan: { months: 12 }, course: { code: 'men' } },
    });
    const women = courses.women as Course;
    expect(await enrolmentIds('demo-super-admin', `?courseId=${women.id}`)).toEqual([
      ids.womanEnrolment,
    ]);
    expect(await enrolmentIds('demo-support', `?courseId=${women.id}`)).toEqual([]);
    expect(await enrolmentIds('demo-admin', `?userId=${ids.byHandUser}`)).toEqual([
      ids.byHandEnrolment,
    ]);
  });

  it('pages with a cursor', async () => {
    const first = StaffEnrolmentPage.parse((await list('demo-super-admin', '?limit=2')).json());
    expect(first.items).toHaveLength(2);
    const rest = StaffEnrolmentPage.parse(
      (await list('demo-super-admin', `?limit=2&cursor=${first.nextCursor}`)).json(),
    );
    expect(rest.items.map((item) => item.enrolment.id)).toEqual([ids.manEnrolment]);
    expect(rest.nextCursor).toBeNull();
    expect((await list('demo-super-admin', '?status=lost')).statusCode).toBe(400);
  });
});
