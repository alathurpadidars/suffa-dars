'use client';

import { FlaskConical } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { apiMode } from '@/lib/api/mode';

/**
 * A slim strip on the website and student area while they run on the development
 * mock, so nobody mistakes sample data for real data. Admin has its own banner.
 */
export function DevNotice() {
  const t = useTranslations('common.devNotice');
  // Rendered after hydration, so the server and browser HTML match.
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(apiMode() === 'mock'), []);
  if (!shown) return null;

  return (
    <aside
      aria-label={t('title')}
      className="border-b border-warning/25 bg-warning-soft px-4 py-2 text-sm text-ink"
    >
      <p className="mx-auto flex max-w-6xl items-start gap-2">
        <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
        <span>
          <strong className="font-semibold text-warning">{t('title')}.</strong> {t('body')}
        </span>
      </p>
    </aside>
  );
}
