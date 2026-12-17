import type { Locale, Messages } from '@suffa/i18n';

// Typed translation keys: a missing or misspelt key fails `pnpm typecheck`.
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
