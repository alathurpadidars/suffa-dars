import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; Next compiles them with the app.
  // From @suffa/db the website imports only `@suffa/db/catalogue` (seed data, no imports).
  transpilePackages: ['@suffa/contracts', '@suffa/db', '@suffa/i18n', '@suffa/ui'],
  poweredByHeader: false,
  // The shared dev app's image (infra/dev-server/shared-app) sets this to get a
  // small self-contained server. Laptops (`pnpm dev`, `pnpm build`) are unchanged.
  ...(process.env.NEXT_OUTPUT_STANDALONE === '1' && {
    output: 'standalone',
    outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  }),
};

export default withNextIntl(nextConfig);
