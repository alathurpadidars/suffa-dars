import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertDevDatabase, createDatabase, type DevDatabase } from '@suffa/db';
import { buildApp } from './app';
import { type Env, loadEnv } from './env';

// Settings come from the .env file at the root of your checkout: copy
// .env.example, then add the lines the dev server made for you
// (infra/dev-server/scripts/add-developer.sh). It is never committed
// (AGENTS.md rule 3). Settings already in the environment win.
const envFile = fileURLToPath(new URL('../../../.env', import.meta.url));
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

let env: Env;
let target: DevDatabase;
try {
  env = loadEnv();
  // Development never touches production (AGENTS.md rule 10). Staging and
  // production get their own rule when the hosting is chosen.
  target = assertDevDatabase(env.DATABASE_URL);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
const database = createDatabase(env.DATABASE_URL as string, { applicationName: 'suffa-api' });

const app = await buildApp({
  env,
  db: database.db,
  readinessChecks: [{ name: 'database', check: database.ping }],
});
app.addHook('onClose', async () => {
  await database.close();
});
app.log.info({ database: target.database, host: target.host }, 'Using the development database');

const shutdown = async (signal: string) => {
  app.log.info({ signal }, 'Shutting down');
  await app.close();
  process.exit(0);
};
process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

try {
  await app.listen({ host: env.HOST, port: env.PORT });
} catch (err) {
  app.log.error({ err }, 'The API could not start');
  process.exit(1);
}
