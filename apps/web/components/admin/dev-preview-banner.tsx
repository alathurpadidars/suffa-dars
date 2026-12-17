'use client';

import { Button } from '@suffa/ui';
import { useQueryClient } from '@tanstack/react-query';
import { FlaskConical } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useState } from 'react';
import { browserMockControls } from '@/lib/api/mock/browser';
import { apiMode } from '@/lib/api/mode';

/**
 * Shown on every admin page while the screens use the development mock, so nobody
 * mistakes sample data for real data. Also holds the mock's test controls, including
 * whether this "staff member" may see the women's track (CLAUDE.md rule 6).
 */
export function DevPreviewBanner() {
  const t = useTranslations('admin.devPreview');
  const queryClient = useQueryClient();
  const failId = useId();
  const womenId = useId();
  const [mock, setMock] = useState(false);
  const [failSaves, setFailSaves] = useState(false);
  const [womenTrack, setWomenTrack] = useState(true);

  // Read after hydration, so the server and browser HTML match.
  useEffect(() => {
    if (apiMode() !== 'mock') return;
    const controls = browserMockControls();
    setMock(true);
    setFailSaves(controls.failSaves());
    setWomenTrack(controls.staffCanSeeWomenTrack());
  }, []);

  if (!mock) return null;

  // The whole mock changed: every area's cached answers are stale.
  const refresh = () => queryClient.invalidateQueries();

  return (
    <aside aria-label={t('title')} className="border-b border-warning/25 bg-warning-soft">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 text-sm sm:px-6 lg:px-10">
        <p className="flex items-start gap-2 text-ink">
          <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>
            <strong className="font-semibold text-warning">{t('title')}.</strong> {t('body')}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              browserMockControls().resetToSampleData();
              void refresh();
            }}
          >
            {t('reset')}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              browserMockControls().removeAllClasses();
              void refresh();
            }}
          >
            {t('clear')}
          </Button>
          <span className="flex min-h-9 items-center gap-2">
            <input
              id={womenId}
              type="checkbox"
              checked={womenTrack}
              onChange={(event) => {
                browserMockControls().setStaffCanSeeWomenTrack(event.target.checked);
                setWomenTrack(event.target.checked);
                void refresh();
              }}
              className="size-4 accent-brand"
            />
            <label htmlFor={womenId} className="text-ink">
              {t('womenTrack')}
            </label>
          </span>
          <span className="flex min-h-9 items-center gap-2">
            <input
              id={failId}
              type="checkbox"
              checked={failSaves}
              onChange={(event) => {
                browserMockControls().setFailSaves(event.target.checked);
                setFailSaves(event.target.checked);
              }}
              className="size-4 accent-brand"
            />
            <label htmlFor={failId} className="text-ink">
              {t('failSaves')}
            </label>
          </span>
        </div>
      </div>
    </aside>
  );
}
