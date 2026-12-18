import type { Course } from '@suffa/contracts/catalogue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NETWORK_ERROR, TIMEOUT_ERROR, UNEXPECTED_RESPONSE } from './api-error';
import {
  CATALOGUE_REVALIDATE_SECONDS,
  CATALOGUE_TAG,
  CATALOGUE_TIMEOUT_MS,
  CatalogueUnavailableError,
  loadCourse,
  loadCourses,
  loadPrebuiltCourses,
  rebuildsInBackground,
} from './site.server';

// Test fixture only: the shape of GET /v1/courses (packages/contracts/src/catalogue.ts).
// The numbers are decision log D-04 in paise; titles are placeholders, not course text.
const BASE = 'http://api.test';

const men: Course = {
  id: '0193b5a0-0000-7000-8000-000000000001',
  code: 'men',
  title: "Men's course",
  summary: null,
  audience: 'men',
  isFree: false,
  format: 'video',
  feeMinor: 169900,
  currency: 'INR',
  plans: [
    {
      id: '0193b5a0-0000-7000-8000-000000000011',
      months: 3,
      priceMinor: 50000,
      listPriceMinor: 50000,
      currency: 'INR',
    },
  ],
  startsOn: '2027-02-08',
  durationYears: 1,
  durationText: '1 year',
  subjects: [{ id: '0193b5a0-0000-7000-8000-000000000021', code: 'FIQH', title: 'Fiqh' }],
};

type Seen = { url: string; init?: RequestInit };

function api(status: number, body: unknown) {
  const seen: Seen[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    seen.push({ url: String(input), init });
    return new Response(JSON.stringify(body), { status });
  };
  return { seen, options: { baseUrl: BASE, fetchImpl } };
}

describe('server catalogue', () => {
  beforeEach(() => {
    // Failures are logged on purpose; keep the test output readable.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('reads the courses in the page language, cached, without the session cookie', async () => {
    const { seen, options } = api(200, { items: [men] });
    const result = await loadCourses('ml', options);

    expect(result).toEqual({ status: 'ok', data: [men] });
    expect(seen[0]?.url).toBe(`${BASE}/v1/courses`);
    expect(seen[0]?.init?.credentials).toBe('omit');
    const headers = (seen[0]?.init?.headers ?? {}) as Record<string, string>;
    expect(headers['accept-language']).toBe('ml');
    expect(seen[0]?.init).toMatchObject({
      next: { revalidate: CATALOGUE_REVALIDATE_SECONDS, tags: [CATALOGUE_TAG] },
    });
    expect(seen[0]?.init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('waits 8 seconds at most (provisional, issue #35 audit B1)', () => {
    expect(CATALOGUE_TIMEOUT_MS).toBe(8000);
  });

  it('returns a timeout error, not an exception, when the API does not answer', async () => {
    vi.useFakeTimers();
    const pending = loadCourses('en', {
      baseUrl: BASE,
      fetchImpl: () => new Promise<Response>(() => {}),
    });
    await vi.advanceTimersByTimeAsync(CATALOGUE_TIMEOUT_MS);
    const result = await pending;
    expect(result.status === 'error' && result.error.code).toBe(TIMEOUT_ERROR);
    expect(console.error).toHaveBeenCalledOnce();
    // The log names the request and the code, never the API address.
    const logged = String(vi.mocked(console.error).mock.calls[0]?.[0]);
    expect(logged).toContain('GET /v1/courses failed: TIMEOUT');
    expect(logged).not.toContain(BASE);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('returns a timeout error when a course body stops arriving', async () => {
    vi.useFakeTimers();
    const pending = loadCourse('men', 'en', {
      baseUrl: BASE,
      fetchImpl: async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(new TextEncoder().encode('{"id":'));
            },
          }),
          { status: 200 },
        ),
    });
    await vi.advanceTimersByTimeAsync(CATALOGUE_TIMEOUT_MS);
    const result = await pending;
    expect(result.status === 'error' && result.error.code).toBe(TIMEOUT_ERROR);
  });

  it('reads one course by its code', async () => {
    const { seen, options } = api(200, men);
    expect(await loadCourse('men', 'en', options)).toEqual({ status: 'ok', data: men });
    expect(seen[0]?.url).toBe(`${BASE}/v1/courses/men`);
  });

  it('says not-found for an unknown course, so the page can show its 404', async () => {
    const { options } = api(404, {
      title: 'Course not found',
      status: 404,
      code: 'COURSE_NOT_FOUND',
    });
    expect(await loadCourse('nope', 'en', options)).toEqual({ status: 'not-found' });
  });

  it('returns an error, not an exception, when the API answers with a problem', async () => {
    const { options } = api(500, { title: 'Server error', status: 500, code: 'INTERNAL' });
    const result = await loadCourses('en', options);
    expect(result.status).toBe('error');
    if (result.status === 'error') expect(result.error.code).toBe('INTERNAL');
    expect(console.error).toHaveBeenCalledOnce();
  });

  it('rejects an answer that breaks the contract', async () => {
    const { options } = api(200, { items: [{ ...men, plans: [{ months: 3 }] }] });
    const result = await loadCourses('en', options);
    expect(result.status === 'error' && result.error.code).toBe(UNEXPECTED_RESPONSE);
  });

  it('returns an error when the API cannot be reached', async () => {
    const result = await loadCourses('en', {
      baseUrl: BASE,
      fetchImpl: async () => {
        throw new TypeError('fetch failed');
      },
    });
    expect(result.status === 'error' && result.error.code).toBe(NETWORK_ERROR);
  });

  it('returns an error when the API address is not set', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '');
    const result = await loadCourses('en');
    expect(result.status).toBe('error');
    vi.unstubAllEnvs();
  });
});

// The home page and the course list are built ahead of time and rebuilt in the background
// (issue #35, audit B2). The environments: the running server, `next build`, `next dev`.
const RUNNING = { NODE_ENV: 'production' };
const BUILDING = { NODE_ENV: 'production', NEXT_PHASE: 'phase-production-build' };
const DEV = { NODE_ENV: 'development' };

describe('catalogue for pages built ahead of time', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('rebuilds in the background only on the running production server', () => {
    expect(rebuildsInBackground(RUNNING)).toBe(true);
    expect(rebuildsInBackground(BUILDING)).toBe(false);
    expect(rebuildsInBackground(DEV)).toBe(false);
    expect(rebuildsInBackground({ NODE_ENV: 'test' })).toBe(false);
  });

  it('returns the courses as loadCourses does', async () => {
    const { options } = api(200, { items: [men] });
    for (const env of [RUNNING, BUILDING, DEV]) {
      expect(await loadPrebuiltCourses('en', options, env)).toEqual({ status: 'ok', data: [men] });
    }
  });

  it('throws while the server rebuilds the page, so the last good page stays', async () => {
    const { options } = api(503, { title: 'Unavailable', status: 503, code: 'UNAVAILABLE' });
    const rebuild = loadPrebuiltCourses('ml', options, RUNNING);
    await expect(rebuild).rejects.toThrow(CatalogueUnavailableError);
    await expect(rebuild).rejects.toThrow('Catalogue unavailable (UNAVAILABLE)');
  });

  it('throws on a timeout while rebuilding, never treating it as no courses', async () => {
    vi.useFakeTimers();
    const hang: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError')));
      });
    const rebuild = loadPrebuiltCourses('en', { baseUrl: BASE, fetchImpl: hang }, RUNNING);
    const caught = rebuild.catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(CATALOGUE_TIMEOUT_MS);
    expect(await caught).toBeInstanceOf(CatalogueUnavailableError);
    vi.useRealTimers();
  });

  it('returns the failure while `next build` makes the first copy, and in development', async () => {
    const { options } = api(503, { title: 'Unavailable', status: 503, code: 'UNAVAILABLE' });
    for (const env of [BUILDING, DEV]) {
      const result = await loadPrebuiltCourses('en', options, env);
      expect(result.status).toBe('error');
    }
  });
});
