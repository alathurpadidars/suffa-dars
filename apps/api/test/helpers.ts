import { type BuildAppOptions, buildApp } from '../src/app';
import { loadEnv } from '../src/env';

/** Settings for tests: no logs, the website's local address allowed. */
export const testEnv = () => loadEnv({ APP_ENV: 'test' });

/** Builds the API as the server does, for app.inject() tests. */
export async function buildTestApp(options: Partial<BuildAppOptions> = {}) {
  return buildApp({ env: testEnv(), ...options });
}
