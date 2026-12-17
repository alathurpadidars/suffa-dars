import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertDevDatabase, type DevDatabase } from '../guard';

/**
 * Reads DATABASE_URL from the .env at the root of the checkout (the lines the
 * dev server made for you) and checks it is a development database.
 */
export function devDatabaseUrl(options: { destructive?: boolean } = {}): {
  url: string;
  target: DevDatabase;
} {
  const envFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const url = process.env.DATABASE_URL;
  const target = assertDevDatabase(url, options);
  return { url: url as string, target };
}

/** Runs a command and turns any error into one clear line and exit code 1. */
export async function run(name: string, task: () => Promise<void>) {
  try {
    await task();
  } catch (err) {
    console.error(`${name} failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  }
}
