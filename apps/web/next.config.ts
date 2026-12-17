import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; Next compiles them with the app.
  transpilePackages: ['@suffa/contracts', '@suffa/i18n', '@suffa/ui'],
  poweredByHeader: false,
};

export default withNextIntl(nextConfig);
