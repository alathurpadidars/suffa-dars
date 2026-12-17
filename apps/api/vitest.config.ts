import { defineConfig } from 'vitest/config';

// Tests start an in-memory PostgreSQL (PGlite), apply every migration and load
// the seed. That takes a few seconds, more when every package's tests run at
// once (`pnpm test`), so the 5-second default is too short.
export default defineConfig({
  test: {
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
