import { drizzle } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import pg from 'pg';
import * as schema from './schema';

export type Schema = typeof schema;

/**
 * The database as every module sees it. The API uses PostgreSQL through
 * node-postgres; tests use an in-memory PostgreSQL (src/testing.ts). Both have
 * this type, so code never knows which one it has.
 */
export type Db = PgDatabase<PgQueryResultHKT, Schema>;

export type Database = {
  db: Db;
  /** Answers when the database is reachable (for GET /readyz). */
  ping: () => Promise<void>;
  close: () => Promise<void>;
};

/**
 * Connects to PostgreSQL. Small pool: five developers share one dev server.
 * Call assertDevDatabase() first wherever only development is allowed.
 */
export function createDatabase(
  url: string,
  { applicationName = 'suffa', max = 5 }: { applicationName?: string; max?: number } = {},
): Database {
  const pool = new pg.Pool({ connectionString: url, max, application_name: applicationName });
  const db = drizzle({ client: pool, schema, casing: 'snake_case' });
  return {
    db,
    ping: async () => {
      await pool.query('select 1');
    },
    close: () => pool.end(),
  };
}
