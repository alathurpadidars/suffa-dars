import type { Course } from '@suffa/contracts/catalogue';
import type { Locale } from '@suffa/i18n';
import { ApiError, toApiError } from './api-error';
import { apiBaseUrl } from './mode';
import { createHttpSiteApi } from './site.http';

// The public catalogue (courses and their fee plans) for Server Components: the home
// page, the course pages and the fees page (issue #35, docs/12-frontend.md section 2).
//
// Server only. Import it from Server Components, never from a 'use client' file.
// It always calls the real API (GET /v1/courses), whatever NEXT_PUBLIC_API_MODE says:
// the browser mock in lib/api/mock cannot run on the server. Automated tests pass
// their own fetch instead (site.server.test.ts).

/** As long as the API lets caches keep the answer (`Cache-Control: max-age=60`). */
export const CATALOGUE_REVALIDATE_SECONDS = 60;
/** For `revalidateTag('catalogue')` when courses or plans change. */
export const CATALOGUE_TAG = 'catalogue';

/**
 * What a page gets back. It never throws, so each page chooses what to show:
 * the data, its 404 page, or an error message with a way to try again.
 */
export type CatalogueResult<T> =
  { status: 'ok'; data: T } | { status: 'not-found' } | { status: 'error'; error: ApiError };

export type CatalogueOptions = {
  /** Tests only: a stand-in for the network. */
  fetchImpl?: typeof fetch;
  /** Tests only: defaults to NEXT_PUBLIC_API_URL. */
  baseUrl?: string;
};

function catalogueApi(locale: Locale, options: CatalogueOptions) {
  return createHttpSiteApi(options.baseUrl ?? apiBaseUrl(), options.fetchImpl, {
    locale,
    // Public data: no session cookie, so one cached copy per language serves everyone.
    credentials: 'omit',
    next: { revalidate: CATALOGUE_REVALIDATE_SECONDS, tags: [CATALOGUE_TAG] },
  });
}

/** Published courses with their subjects and plans, in the page's language. */
export async function loadCourses(
  locale: Locale,
  options: CatalogueOptions = {},
): Promise<CatalogueResult<Course[]>> {
  try {
    return { status: 'ok', data: await catalogueApi(locale, options).listCourses() };
  } catch (error) {
    return failed('GET /v1/courses', error);
  }
}

/** One published course by its code ("men", "women", "tahseen", "qasas"). */
export async function loadCourse(
  code: string,
  locale: Locale,
  options: CatalogueOptions = {},
): Promise<CatalogueResult<Course>> {
  try {
    return { status: 'ok', data: await catalogueApi(locale, options).getCourse(code) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { status: 'not-found' };
    return failed('GET /v1/courses/{code}', error);
  }
}

/** Logs the failure on the server (no personal data: the catalogue is public). */
function failed(request: string, error: unknown): { status: 'error'; error: ApiError } {
  const apiError = toApiError(error);
  const reason = error instanceof ApiError ? '' : ` (${String(error)})`;
  console.error(`[catalogue] ${request} failed: ${apiError.code} ${apiError.status}${reason}`);
  return { status: 'error', error: apiError };
}
