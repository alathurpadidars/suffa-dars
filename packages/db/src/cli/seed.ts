// pnpm db:seed: roles, permissions, courses, the demo users and the demo
// admissions (students at every step) into the development database.
import { createDatabase } from '../client';
import { seed } from '../seed';
import { devDatabaseUrl, run } from './env';

await run('db:seed', async () => {
  const { url, target } = devDatabaseUrl();
  const database = createDatabase(url, { applicationName: 'suffa-db-seed', max: 1 });
  try {
    await seed(database.db, { demo: true, demoAdmissions: true });
    console.log(`Seed data loaded into ${target.database} on ${target.host}.`);
  } finally {
    await database.close();
  }
});
