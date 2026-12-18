import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; Next compiles them with the app.
  // From @suffa/db the website imports only `@suffa/db/catalogue` (seed data, no imports).
  transpilePackages: ['@suffa/contracts', '@suffa/db', '@suffa/i18n', '@suffa/ui'],
  poweredByHeader: false,
};

export default withNextIntl(nextConfig);
