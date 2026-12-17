// pnpm db:migrate: applies new migrations to YOUR development database.
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createDatabase } from '../client';
import { MIGRATIONS_FOLDER } from '../migrate';
import { devDatabaseUrl, run } from './env';

await run('db:migrate', async () => {
  const { url, target } = devDatabaseUrl();
  const database = createDatabase(url, { applicationName: 'suffa-db-migrate', max: 1 });
  try {
    await migrate(database.db as Parameters<typeof migrate>[0], {
      migrationsFolder: MIGRATIONS_FOLDER,
    });
    console.log(`Migrations applied to ${target.database} on ${target.host}.`);
  } finally {
    await database.close();
  }
});
