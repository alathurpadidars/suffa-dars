import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import type { Database } from './client';
import { MIGRATIONS_FOLDER } from './migrate';
import * as schema from './schema';
import { seed } from './seed';

/**
 * A fresh PostgreSQL in memory (PGlite) with every migration applied, for tests.
 * It needs no dev server and no network, so tests run the same on every laptop
 * and in CI. `seeded: true` also loads the roles and the demo users.
 */
export async function createTestDatabase({
  seeded = true,
}: {
  seeded?: boolean;
} = {}): Promise<Database> {
  const client = new PGlite();
  const db = drizzle({ client, schema, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  if (seeded) await seed(db, { demo: true });
  return {
    db,
    ping: async () => {
      await client.query('select 1');
    },
    close: () => client.close(),
  };
}
