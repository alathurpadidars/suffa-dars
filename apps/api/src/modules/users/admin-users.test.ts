import { Account } from '@suffa/contracts/account';
import { Problem } from '@suffa/contracts/problem';
import { UserDetail, UserPage } from '@suffa/contracts/staff';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readyStudent } from '../../../test/admissions';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';

const { auditLogs } = schema;

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
const ids: Record<string, string> = {};

async function accountId(headers: Record<string, string>): Promise<string> {
  const res = await app.inject({ method: 'GET', url: '/v1/me/account', headers });
  return Account.parse(res.json()).id;
}

beforeAll(async () => {
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  app = await buildTestApp({ db });
  ids.man = await accountId(await readyStudent(app, 'list-man', 'male'));
  ids.woman = await accountId(await readyStudent(app, 'list-woman', 'female'));
  ids.noForm = await accountId(signedInAs('list-no-form'));
});
afterAll(async () => {
  await app.close();
  await close();
});

const get = (uid: string | null, url: string) =>
  app.inject({ method: 'GET', url, headers: uid ? signedInAs(uid) : {} });

const listed = async (uid: string, query = '') => {
  const res = await get(uid, `/v1/admin/users${query}`);
  expect(res.statusCode).toBe(200);
  return UserPage.parse(res.json());
};

const auditLines = (action: string) =>
  db.select().from(auditLogs).where(eq(auditLogs.action, action));

describe('GET /v1/admin/users', () => {
  it('needs student.view', async () => {
    expect((await get(null, '/v1/admin/users')).statusCode).toBe(401);
    expect((await get('demo-student-men', '/v1/admin/users')).statusCode).toBe(403);
    expect((await get('demo-student-men', `/v1/admin/users/${ids.man}`)).statusCode).toBe(403);
  });

  it('shows women’s-track people only to permitted staff, and logs that read', async () => {
    const support = await listed('demo-support', '?q=list-');
    expect(support.items.map((user) => user.id)).toEqual([ids.man]);
    expect(await auditLines('user.list_viewed')).toHaveLength(0);

    const permitted = await listed('demo-support-women', '?q=list-');
    expect(permitted.items.map((user) => user.id)).toEqual([ids.woman, ids.man]);
    const [line] = await auditLines('user.list_viewed');
    expect(line).toMatchObject({ track: 'women', meta: { userIds: [ids.woman] } });

    // Without the form there is no track yet: hidden like the women's track.
    const all = await listed('demo-support', '?limit=100');
    expect(all.items.every((user) => user.track === 'men')).toBe(true);
    expect(all.items.map((user) => user.id)).not.toContain(ids.noForm);
    const superAdmin = await listed('demo-super-admin', '?limit=100');
    expect(superAdmin.items.find((user) => user.id === ids.noForm)).toMatchObject({
      fullName: null,
      track: null,
      profileComplete: false,
    });
  });

  it('finds by name, email or phone, and by track; % and _ are taken literally', async () => {
    const byName = await listed('demo-super-admin', '?q=TEST%20LIST-WOMAN');
    expect(byName.items.map((user) => user.id)).toEqual([ids.woman]);
    const byEmail = await listed('demo-super-admin', '?q=finance@suffa');
    expect(byEmail.items.map((user) => user.email)).toEqual(['finance@suffa.test']);
    const men = await listed('demo-super-admin', '?q=list-&track=men');
    expect(men.items.map((user) => user.id)).toEqual([ids.man]);
    expect((await listed('demo-super-admin', '?q=%25%25')).items).toEqual([]);
    expect((await listed('demo-super-admin', '?q=__')).items).toEqual([]);
    const tooShort = await get('demo-super-admin', '/v1/admin/users?q=a');
    expect(Problem.parse(tooShort.json()).code).toBe('VALIDATION_FAILED');
  });

  it('pages through everyone once, newest first', async () => {
    const everyone = (await listed('demo-super-admin', '?limit=100')).items.map((u) => u.id);
    const paged: string[] = [];
    let cursor: string | null = null;
    do {
      const page: UserPage = await listed(
        'demo-super-admin',
        `?limit=3${cursor ? `&cursor=${cursor}` : ''}`,
      );
      paged.push(...page.items.map((user) => user.id));
      cursor = page.nextCursor;
    } while (cursor);
    expect(paged).toEqual(everyone);
    expect(everyone.length).toBeGreaterThan(6);
  });
});

describe('GET /v1/admin/users/{userId}', () => {
  it('shows one person with their consents; 404 for a hidden or unknown one', async () => {
    const man = await get('demo-support', `/v1/admin/users/${ids.man}`);
    expect(man.statusCode).toBe(200);
    const detail = UserDetail.parse(man.json());
    expect(detail).toMatchObject({ fullName: 'Test list-man', state: 'Kerala', track: 'men' });
    expect(detail.consents.map((consent) => consent.policy)).toEqual(['privacy_policy']);

    expect((await get('demo-support', `/v1/admin/users/${ids.woman}`)).statusCode).toBe(404);
    expect((await get('demo-support', `/v1/admin/users/${ids.noForm}`)).statusCode).toBe(404);
    const unknown = '01890000-0000-7000-8000-000000000000';
    expect((await get('demo-super-admin', `/v1/admin/users/${unknown}`)).statusCode).toBe(404);

    const woman = await get('demo-support-women', `/v1/admin/users/${ids.woman}`);
    expect(woman.statusCode).toBe(200);
    const [line] = await auditLines('user.viewed');
    expect(line).toMatchObject({ entityId: ids.woman, track: 'women' });
  });

  it('lists the roles of staff', async () => {
    const page = await listed('demo-super-admin', '?q=finance@suffa');
    const finance = await get('demo-super-admin', `/v1/admin/users/${page.items[0]?.id}`);
    expect(UserDetail.parse(finance.json()).roles).toEqual(['finance']);
  });
});
