import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { isPreviewAvailable, PREVIEW_ONLY_PATHS } from './lib/preview-access';

// Next.js 16 "proxy" (formerly middleware): adds the locale prefix to every page URL.
// Sign-in redirects for the student, teacher and admin areas are added here later
// (docs/12-frontend.md section 5).
const handleLocale = createMiddleware(routing);

/** /admin, /learn, /sign-in and below, with or without a locale prefix. Captures the locale. */
const PREVIEW_PATH = new RegExp(
  `^/(?:(${routing.locales.join('|')})/)?(?:${PREVIEW_ONLY_PATHS.join('|')})(?:/|$)`,
);

export default function proxy(request: NextRequest) {
  const preview = PREVIEW_PATH.exec(request.nextUrl.pathname);
  if (preview && !isPreviewAvailable()) {
    // Answer "Page not found" before any of that code runs. A check in a layout is
    // not enough by itself: Next renders a layout and its page in parallel, so the
    // page's output would still reach the response.
    const locale = preview[1] ?? routing.defaultLocale;
    return NextResponse.rewrite(new URL(`/${locale}/page-not-found`, request.url));
  }
  return handleLocale(request);
}

export const config = {
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
