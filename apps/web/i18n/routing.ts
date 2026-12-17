import { defaultLocale, locales } from '@suffa/i18n';
import { defineRouting } from 'next-intl/routing';

/** Every page lives under /ml or /en (docs/12-frontend.md section 1). */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
});
