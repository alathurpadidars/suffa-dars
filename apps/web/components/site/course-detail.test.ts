import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MEN_COURSE_FIXTURE, TAHSEEN_COURSE_FIXTURE } from '@/lib/test-utils/catalogue-fixtures';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';

// The joining panel's words on a free course and on a paid course. Sign-in, enrolments and
// the preview switch are test doubles; no API is called.
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: unknown; className?: string; children?: ReactNode }) =>
    createElement('a', { className: props.className }, props.children),
  usePathname: () => '/courses/tahseen',
}));
const preview = vi.fn();
vi.mock('@/lib/preview-access', () => ({ isPreviewAvailable: () => preview() }));
vi.mock('@/lib/learn/queries', () => ({
  useMe: () => ({ isPending: false, data: null }),
  useLearning: () => ({ data: undefined }),
  useApply: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));

const { ApplyPanel } = await import('./course-detail');
const render = (course: typeof MEN_COURSE_FIXTURE) =>
  renderWithIntl(createElement(ApplyPanel, { course })).text;

describe('ApplyPanel in production', () => {
  beforeEach(() => preview.mockReturnValue(false));

  it('says a free course opens with sign-in, without admissions wording', () => {
    const text = render(TAHSEEN_COURSE_FIXTURE);
    expect(text).toContain('Joining opens when sign-in is ready.');
    expect(text).not.toMatch(/admission|apply|payment/i);
  });

  it('keeps "Admissions open soon" for a paid course', () => {
    expect(render(MEN_COURSE_FIXTURE)).toContain('Admissions open soon.');
  });
});

describe('ApplyPanel in the development preview, signed out', () => {
  beforeEach(() => preview.mockReturnValue(true));

  it('asks to sign in to join a free course, and to apply for a paid one', () => {
    expect(render(TAHSEEN_COURSE_FIXTURE)).toContain('Sign in to join');
    expect(render(TAHSEEN_COURSE_FIXTURE)).not.toContain('Sign in to apply');
    expect(render(MEN_COURSE_FIXTURE)).toContain('Sign in to apply');
  });
});
