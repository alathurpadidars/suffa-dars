import { describe, expect, it } from 'vitest';
import { assertDevDatabase, DevDatabaseGuardError } from '../src/guard';

const url = (host: string, db = 'suffa_navar') => `postgres://suffa_navar:x@${host}:5433/${db}`;

describe('development database guard', () => {
  it.each([
    'ramshad-pc',
    'suffa-dev',
    'localhost',
    '127.0.0.1',
    '[::1]',
    '100.84.202.50',
    'ramshad-pc.tail1234.ts.net',
  ])('allows %s', (host) => {
    expect(assertDevDatabase(url(host)).database).toBe('suffa_navar');
  });

  it.each([
    'db.example.com',
    'ep-cool-name-123.ap-southeast-1.aws.neon.tech',
    '10.0.0.5',
    '100.128.0.1',
    '100.63.255.255',
    'ramshad-pc.example.com',
  ])('refuses %s', (host) => {
    expect(() => assertDevDatabase(url(host))).toThrow(DevDatabaseGuardError);
  });

  it('explains what to do when DATABASE_URL is missing', () => {
    expect(() => assertDevDatabase(undefined)).toThrow(/root of your checkout/);
  });

  it('refuses anything that is not PostgreSQL', () => {
    expect(() => assertDevDatabase('mysql://localhost/suffa')).toThrow(/postgres:\/\//);
  });

  it('lets a reset touch your own database but never the shared one', () => {
    expect(assertDevDatabase(url('ramshad-pc'), { destructive: true }).database).toBe(
      'suffa_navar',
    );
    expect(() =>
      assertDevDatabase(url('ramshad-pc', 'suffa_shared'), { destructive: true }),
    ).toThrow(/everyone uses it/);
    expect(assertDevDatabase(url('ramshad-pc', 'suffa_shared')).database).toBe('suffa_shared');
  });
});
