import { fileURLToPath } from 'node:url';

/** The SQL files drizzle-kit writes. Never edit one after it is merged. */
export const MIGRATIONS_FOLDER = fileURLToPath(new URL('../migrations', import.meta.url));
