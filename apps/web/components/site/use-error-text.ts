'use client';

import { useTranslations } from 'next-intl';

export function useErrorText(form: 'sign-in' | 'profile') {
  const t = useTranslations('auth.errors');
  return (code: string | undefined) => {
    if (!code) return undefined;
    if (code === 'invalid_email' && form === 'sign-in') return t(code);
    if (code === 'required' || code === 'invalid_phone' || code === 'too_long') return t(code);
    return t('invalid');
  };
}
