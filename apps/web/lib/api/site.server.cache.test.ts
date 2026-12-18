import type { Course } from '@suffa/contracts/catalogue';
import { describe, expect, it, vi } from 'vitest';

// React's cache() only remembers answers inside a Server Components render; in this test
// environment it is a pass-through. This stand-in remembers by every argument, as React
// does within one request, to check what the loaders share and what they keep apart.
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  const cache = <A extends unknown[], R>(fn: (...args: A) => R) => {
    const answers = new Map<string, R>();
    const ids = new Map<unknown, number>();
    const key = (args: A) =>
      args
        .map((arg) => {
          if (typeof arg !== 'object' || arg === null) return JSON.stringify(arg) ?? 'undefined';
          if (!ids.has(arg)) ids.set(arg, ids.size);
          return `object#${ids.get(arg)}`;
        })
        .join('|');
    return (...args: A) => {
      const k = key(args);
      if (!answers.has(k)) answers.set(k, fn(...args));
      return answers.get(k) as R;
    };
  };
  return { ...react, cache };
});

const { loadCourse, loadCourses } = await import('./site.server');

const BASE = 'http://api.test';
// Test fixture only (packages/contracts/src/catalogue.ts); titles are placeholders.
const course = (code: string, title: string): Course => ({
  id: `0193b5a0-0000-7000-8000-0000000000${code === 'men' ? '01' : '02'}`,
  code,
  title,
  summary: null,
  audience: code === 'women' ? 'women' : 'men',
  isFree: false,
  format: 'video',
  feeMinor: null,
  currency: 'INR',
  plans: [],
  startsOn: null,
  durationYears: null,
  durationText: null,
  subjects: [],
});

/** One stand-in API for every call, so the test sees how often it was asked. */
function countingApi() {
  const seen: { url: string; language?: string }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    const language = ((init?.headers ?? {}) as Record<string, string>)['accept-language'];
    seen.push({ url, language });
    const code = url.split('/').pop() ?? '';
    const body =
      code === 'courses'
        ? { items: [course('men', `men-${language}`)] }
        : course(code, `${code}-${language}`);
    return new Response(JSON.stringify(body), { status: 200 });
  };
  return { seen, options: { baseUrl: BASE, fetchImpl } };
}

describe('server catalogue within one render', () => {
  it('asks the API once when metadata and page load the same course', async () => {
    const { seen, options } = countingApi();
    const [forMetadata, forPage] = await Promise.all([
      loadCourse('men', 'en', options),
      loadCourse('men', 'en', options),
    ]);
    expect(seen).toHaveLength(1);
    expect(forPage).toBe(forMetadata);
  });

  it('keeps each language and each course code apart', async () => {
    const { seen, options } = countingApi();
    const menEn = await loadCourse('men', 'en', options);
    const menMl = await loadCourse('men', 'ml', options);
    const womenEn = await loadCourse('women', 'en', options);

    expect(seen.map((call) => `${call.url} ${call.language}`)).toEqual([
      `${BASE}/v1/courses/men en`,
      `${BASE}/v1/courses/men ml`,
      `${BASE}/v1/courses/women en`,
    ]);
    expect(menEn.status === 'ok' && menEn.data.title).toBe('men-en');
    expect(menMl.status === 'ok' && menMl.data.title).toBe('men-ml');
    expect(womenEn.status === 'ok' && womenEn.data.title).toBe('women-en');
  });

  it('keeps the course list apart per language too', async () => {
    const { seen, options } = countingApi();
    await loadCourses('en', options);
    await loadCourses('en', options);
    await loadCourses('ml', options);
    expect(seen.map((call) => call.language)).toEqual(['en', 'ml']);
  });
});
