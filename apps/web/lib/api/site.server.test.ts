import type { Course } from '@suffa/contracts/catalogue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NETWORK_ERROR, UNEXPECTED_RESPONSE } from './api-error';
import {
  CATALOGUE_REVALIDATE_SECONDS,
  CATALOGUE_TAG,
  loadCourse,
  loadCourses,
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
