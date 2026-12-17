// pnpm db:seed: roles, permissions and the demo users into YOUR development database.
import { createDatabase } from '../client';
import { seed } from '../seed';
import { devDatabaseUrl, run } from './env';

await run('db:seed', async () => {
  const { url, target } = devDatabaseUrl();
  const database = createDatabase(url, { applicationName: 'suffa-db-seed', max: 1 });
  try {
    await seed(database.db, { demo: true });
    console.log(`Seed data loaded into ${target.database} on ${target.host}.`);
  } finally {
    await database.close();
  }
});
