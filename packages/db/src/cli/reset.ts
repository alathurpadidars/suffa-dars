// pnpm db:reset: empties YOUR development database, then migrates and seeds it.
// It refuses the shared database and anything that is not the dev server or
// this computer (src/guard.ts).
import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createDatabase } from '../client';
import { MIGRATIONS_FOLDER } from '../migrate';
import { seed } from '../seed';
import { devDatabaseUrl, run } from './env';

await run('db:reset', async () => {
  const { url, target } = devDatabaseUrl({ destructive: true });
  const database = createDatabase(url, { applicationName: 'suffa-db-reset', max: 1 });
  try {
    await database.db.execute(sql`drop schema if exists drizzle cascade`);
    await database.db.execute(sql`drop schema if exists public cascade`);
    await database.db.execute(sql`create schema public`);
    await migrate(database.db as Parameters<typeof migrate>[0], {
      migrationsFolder: MIGRATIONS_FOLDER,
    });
    await seed(database.db, { demo: true });
    console.log(`${target.database} on ${target.host} was reset, migrated and seeded.`);
  } finally {
    await database.close();
  }
});
