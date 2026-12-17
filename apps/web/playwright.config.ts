import { defineConfig, devices } from '@playwright/test';

// End-to-end tests for the web app: `pnpm --filter @suffa/web test:e2e`.
// They start their own `next dev` on port 3100 (so a running `pnpm dev` on 3000 is
// untouched) with every screen on the development mock. Each test gets a fresh
// browser profile, so it starts from the sample data.
const PORT = 3100;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  // `next dev` compiles each route on its first visit: warm-up.ts requests them all
  // first, and the timeouts leave room for a slow machine.
  globalSetup: './e2e/warm-up.ts',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    // The smallest phone width the admin screens must work at (docs/11-ui-ux.md).
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } } },
  ],
  webServer: {
    command: `pnpm exec next dev --port ${PORT}`,
    url: `http://localhost:${PORT}/en`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { NEXT_PUBLIC_API_MODE: 'mock' },
  },
});
