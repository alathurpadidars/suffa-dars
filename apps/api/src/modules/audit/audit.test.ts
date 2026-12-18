import { Problem } from '@suffa/contracts/problem';
import { AuditPage } from '@suffa/contracts/staff';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';
import { recordAudit } from '../../core/audit';

let app: App;
let close: () => Promise<void>;
let financeId: string;

beforeAll(async () => {
  const database = await createTestDatabase();
  close = database.close;
  app = await buildTestApp({ db: database.db });
  const [finance] = await database.db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.firebaseUid, 'demo-finance'));
  financeId = finance?.id as string;
  const line = (action: string, track: 'men' | 'women' | null, actor: string | null = null) =>
    recordAudit(database.db, {
      actorUserId: actor,
      action,
      entityType: 'enrolment',
      entityId: action,
      track,
      meta: { reason: `about ${track ?? 'nobody'}` },
    });
  await line('test.men_1', 'men', financeId);
  await line('test.women_1', 'women', financeId);
  await line('test.system', null);
  await line('test.men_2', 'men');
  await line('test.women_2', 'women');
});
afterAll(async () => {
  await app.close();
  await close();
});

const read = (uid: string | null, query = '') =>
  app.inject({
    method: 'GET',
    url: `/v1/admin/audit${query}`,
    headers: uid ? signedInAs(uid) : {},
  });

const actions = (body: unknown) => AuditPage.parse(body).items.map((item) => item.action);

describe('GET /v1/admin/audit', () => {
  it('needs audit.view', async () => {
    expect((await read(null)).statusCode).toBe(401);
    for (const uid of ['demo-support', 'demo-finance', 'demo-teacher', 'demo-student-men']) {
      expect((await read(uid)).statusCode).toBe(403);
    }
  });

  it('hides lines about women’s-track students from staff without women_track.view', async () => {
    const admin = await read('demo-admin');
    expect(admin.statusCode).toBe(200);
    expect(admin.headers['cache-control']).toBe('no-store');
    expect(actions(admin.json())).toEqual(['test.men_2', 'test.system', 'test.men_1']);
    const superAdmin = await read('demo-super-admin');
    expect(actions(superAdmin.json())).toEqual([
      'test.women_2',
      'test.men_2',
      'test.system',
      'test.women_1',
      'test.men_1',
    ]);
  });

  it('pages newest first with a cursor, never repeating a line', async () => {
    const first = AuditPage.parse((await read('demo-super-admin', '?limit=2')).json());
    expect(first.items.map((item) => item.action)).toEqual(['test.women_2', 'test.men_2']);
    expect(first.nextCursor).toBe(first.items[1]?.id);
    const second = AuditPage.parse(
      (await read('demo-super-admin', `?limit=2&cursor=${first.nextCursor}`)).json(),
    );
    expect(second.items.map((item) => item.action)).toEqual(['test.system', 'test.women_1']);
    const last = AuditPage.parse(
      (await read('demo-super-admin', `?limit=2&cursor=${second.nextCursor}`)).json(),
    );
    expect(last.items.map((item) => item.action)).toEqual(['test.men_1']);
    expect(last.nextCursor).toBeNull();
  });

  it('filters by action, record and staff member, and names the staff member', async () => {
    expect(actions((await read('demo-super-admin', '?action=test.system')).json())).toEqual([
      'test.system',
    ]);
    const record = await read('demo-super-admin', '?entityType=enrolment&entityId=test.men_1');
    const [line] = AuditPage.parse(record.json()).items;
    expect(line).toMatchObject({
      action: 'test.men_1',
      actor: { id: financeId },
      meta: { reason: 'about men' },
    });
    expect(line?.actor?.fullName).toEqual(expect.any(String));
    const byFinance = await read('demo-admin', `?actorUserId=${financeId}`);
    expect(actions(byFinance.json())).toEqual(['test.men_1']);
  });

  it('refuses a bad page request', async () => {
    for (const query of ['?limit=0', '?limit=101', '?cursor=not-an-id']) {
      const res = await read('demo-super-admin', query);
      expect(res.statusCode).toBe(400);
      expect(Problem.parse(res.json()).code).toBe('VALIDATION_FAILED');
    }
  });
});
