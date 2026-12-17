import { existsSync } from 'node:fs';
import { buildApp } from './app';
import { loadEnv } from './env';

// Settings come from apps/api/.env on your laptop (copy .env.example). It is
// never committed (AGENTS.md rule 3).
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const env = loadEnv();
const app = await buildApp({ env });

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
