import { StaffPaymentPage, UserPage } from '@suffa/contracts/staff';
import { seed } from '@suffa/db';
import { createTestDatabase } from '@suffa/db/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';

// The demo students `pnpm db:seed` adds (packages/db/src/seed/demo-admissions.ts)
// must follow the women's-track rule on the staff pages, like real students.

let app: App;
let close: () => Promise<void>;

beforeAll(async () => {
  const database = await createTestDatabase();
  await seed(database.db, { demo: true, demoAdmissions: true });
  close = database.close;
  app = await buildTestApp({ db: database.db });
});
afterAll(async () => {
  await app.close();
  await close();
});

async function names(uid: string) {
  const res = await app.inject({
    method: 'GET',
    url: '/v1/admin/users?q=Demo%20student%200&limit=100',
    headers: signedInAs(uid),
  });
  expect(res.statusCode).toBe(200);
  return UserPage.parse(res.json())
    .items.map((user) => user.fullName)
    .sort();
}

async function receipts(uid: string) {
  const res = await app.inject({
    method: 'GET',
    url: '/v1/admin/payments?q=SUFFA-DEMO&limit=100',
    headers: signedInAs(uid),
  });
  expect(res.statusCode).toBe(200);
  return StaffPaymentPage.parse(res.json())
    .items.map((item) => item.payment.receiptNo)
    .sort();
}

describe('demo admissions on the staff pages', () => {
  it('hides the women’s-track demo students from staff without permission', async () => {
    expect(await names('demo-support')).toEqual([
      'Demo student 01',
      'Demo student 02',
      'Demo student 03',
      'Demo student 04',
    ]);
    expect(await names('demo-support-women')).toEqual([
      'Demo student 01',
      'Demo student 02',
      'Demo student 03',
      'Demo student 04',
      'Demo student 05',
      'Demo student 06',
      'Demo student 07',
    ]);
  });

  it('hides their payments too', async () => {
    expect(await receipts('demo-finance')).toEqual(['SUFFA-DEMO-03']);
    expect(await receipts('demo-super-admin')).toEqual(['SUFFA-DEMO-03', 'SUFFA-DEMO-06']);
  });
});
