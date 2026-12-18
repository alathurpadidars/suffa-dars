import { asc, eq, like } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import type { Database } from '../src/client';
import { auditLogs, consents, enrolments, payments, users } from '../src/schema';
import { DEMO_STUDENTS, DEMO_USERS, demoFirebaseUidFor, seed } from '../src/seed';
import { createTestDatabase } from '../src/testing';

let database: Database | undefined;
afterEach(async () => {
  await database?.close();
  database = undefined;
});

async function snapshot(db: Database['db']) {
  return db
    .select({
      uid: users.firebaseUid,
      track: users.track,
      enrolment: enrolments.status,
      source: enrolments.source,
      accessUntil: enrolments.accessUntil,
      payment: payments.status,
      receipt: payments.receiptNo,
      amountMinor: payments.amountMinor,
    })
    .from(users)
    .leftJoin(enrolments, eq(enrolments.userId, users.id))
    .leftJoin(payments, eq(payments.enrolmentId, enrolments.id))
    .where(like(users.firebaseUid, 'demo-student-0%'))
    .orderBy(asc(users.firebaseUid));
}

describe('demo admissions seed', () => {
  it('is not in the tests’ database unless asked for', async () => {
    database = await createTestDatabase();
    expect(await snapshot(database.db)).toEqual([]);
  });

  it('adds a student at every step of the admission, once', async () => {
    database = await createTestDatabase();
    const { db } = database;
    await seed(db, { demo: true, demoAdmissions: true });
    const first = await snapshot(db);

    expect(
      first.map((row) => [row.uid, row.track, row.enrolment, row.source, row.payment]),
    ).toEqual([
      ['demo-student-01', 'men', null, null, null],
      ['demo-student-02', 'men', 'pending_payment', 'paid', 'pending'],
      ['demo-student-03', 'men', 'active', 'paid', 'paid'],
      ['demo-student-04', 'men', 'active', 'manual', null],
      ['demo-student-05', 'women', 'pending_payment', 'paid', 'failed'],
      ['demo-student-06', 'women', 'active', 'paid', 'paid'],
      ['demo-student-07', 'women', 'active', 'scholarship', null],
      ['demo-student-08', null, null, null, null],
    ]);
    // Integer paise from the standard plans (decision log D-04).
    expect(first.filter((row) => row.payment).map((row) => row.amountMinor)).toEqual([
      50000, 89900, 50000, 169900,
    ]);
    expect(first.filter((row) => row.receipt).map((row) => row.receipt)).toEqual([
      'SUFFA-DEMO-03',
      'SUFFA-DEMO-06',
    ]);
    expect(first.every((row) => (row.enrolment === 'active') === (row.accessUntil !== null))).toBe(
      true,
    );

    // Everyone past the sign-up accepted the privacy policy.
    expect(await db.$count(consents)).toBe(7);
    // Places given by staff are in the audit log, as the real enrol-by-hand does.
    const [admin] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.firebaseUid, 'demo-admin'));
    const lines = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, 'enrolment.created_by_hand'));
    expect(lines.map((line) => [line.actorUserId, line.track])).toEqual([
      [admin?.id, 'men'],
      [admin?.id, 'women'],
    ]);

    // Running the seed again changes nothing.
    await seed(db, { demo: true, demoAdmissions: true });
    expect(await snapshot(db)).toEqual(first);
    expect(await db.$count(consents)).toBe(7);
  });

  it('finds the demo person for a made-up phone number', () => {
    expect(DEMO_STUDENTS).toHaveLength(8);
    expect(demoFirebaseUidFor('+910000000107')).toBe('demo-admin');
    expect(demoFirebaseUidFor('+910000000205')).toBe('demo-student-05');
    expect(demoFirebaseUidFor('+919999000001')).toBeNull();
    const phones = DEMO_USERS.map((person) => person.phone);
    expect(new Set(phones).size).toBe(phones.length);
  });
});
