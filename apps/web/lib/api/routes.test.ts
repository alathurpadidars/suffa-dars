import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Every endpoint the website calls must exist in the API (#98). The website's other
// tests run against the mock, so without this check a client can call a route the
// API never had, and nobody notices until the real API is switched on.
//
// The check reads the source: the routes the API registers (`app.get('/v1/…'` in
// apps/api/src) and the calls in the website's http clients (`http.get('/v1/…'` and
// `http.send('POST', '/v1/…'` in lib/api/*.http.ts). Ids become `:param`, and a
// query string is ignored. So write each path inline in the call, never through a
// helper or a variable: the test fails on a call it cannot read.

const WEB_API = fileURLToPath(new URL('./', import.meta.url));
const API_SRC = fileURLToPath(new URL('../../../api/src/', import.meta.url));

/**
 * Calls the API does not serve yet, each with the issue that removes it. When the
 * issue lands, delete its lines: this test fails while a listed call is still listed
 * but no longer missing, so the list never goes stale.
 */
const NOT_IN_API_YET: Record<string, string> = {
  // Old student client (LearnerApi): replaced by the admissions endpoints in #97.
  'POST /v1/auth/code': '#97',
  'POST /v1/auth/code/verify': '#97',
  'GET /v1/me': '#97',
  'GET /v1/me/receipts': '#97',
  'POST /v1/courses/:param/applications': '#97',
  // Lessons and subject chats for students: #92 and #94.
  'GET /v1/me/learning': '#92',
  'GET /v1/me/classes/:param': '#92',
  'GET /v1/classes': '#92',
  'GET /v1/classes/:param': '#92',
  'GET /v1/me/doubts': '#94',
  'POST /v1/classes/:param/doubts': '#94',
  // Old admin client (AdminApi): the admin screens move to staff.ts in #39.
  'GET /v1/admin/me': '#39',
  'GET /v1/admin/overview': '#39',
  'GET /v1/admin/students': '#39',
  'POST /v1/admin/students': '#39',
  'GET /v1/admin/students/:param': '#39',
  'GET /v1/admin/doubts': '#39',
  'GET /v1/admin/doubts/:param': '#39',
  'PUT /v1/admin/doubts/:param/answer': '#39',
  // Staff lessons and recordings: #91.
  'GET /v1/admin/classes': '#91',
  'POST /v1/admin/classes': '#91',
  'GET /v1/admin/classes/:param': '#91',
  'PUT /v1/admin/classes/:param': '#91',
  'GET /v1/admin/subjects': '#91',
};

function filesIn(dir: string, match: (name: string) => boolean): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((name) => match(name) && !name.includes('.test.'))
    .map((name) => join(dir, name));
}

const normalise = (method: string, path: string) =>
  `${method.toUpperCase()} ${path
    .split('?')[0]
    ?.replace(/\$\{[^}]+\}/g, ':param')
    .replace(/:[A-Za-z]+/g, ':param')}`;

/** `app.get(\n  '/v1/courses',` and the like, in every API source file. */
function apiRoutes(): Set<string> {
  const routes = new Set<string>();
  for (const file of filesIn(API_SRC, (name) => name.endsWith('.ts'))) {
    const source = readFileSync(file, 'utf8');
    for (const [, method, path] of source.matchAll(
      /\bapp\.(get|post|put|patch|delete)\(\s*'(\/v1\/[^']*)'/g,
    )) {
      routes.add(normalise(method ?? '', path ?? ''));
    }
  }
  return routes;
}

/** `http.get('/v1/…'`, `http.get(withQuery('/v1/…'` and `http.send('POST', '/v1/…'` in the http clients. */
function webCalls(): { calls: Map<string, string>; unreadable: string[] } {
  const calls = new Map<string, string>();
  const unreadable: string[] = [];
  for (const file of filesIn(WEB_API, (name) => name.endsWith('.http.ts'))) {
    const source = readFileSync(file, 'utf8');
    const name = file.slice(WEB_API.length);
    for (const [call] of source.matchAll(
      /\bhttp\.(get|send)\(\s*(?!(?:withQuery\(\s*)?['`]\/v1\/|'[A-Z]+',\s*['`]\/v1\/)[^)]{0,40}/g,
    )) {
      unreadable.push(`${name}: ${call}`);
    }
    for (const [, path] of source.matchAll(
      /\bhttp\.get\(\s*(?:withQuery\(\s*)?['`](\/v1\/[^'`]*)['`]/g,
    )) {
      calls.set(normalise('GET', path ?? ''), name);
    }
    for (const [, method, path] of source.matchAll(
      /\bhttp\.send\(\s*'([A-Z]+)',\s*['`](\/v1\/[^'`]*)['`]/g,
    )) {
      calls.set(normalise(method ?? '', path ?? ''), name);
    }
  }
  return { calls, unreadable };
}

describe('website calls and API routes', () => {
  const routes = apiRoutes();
  const { calls, unreadable } = webCalls();

  it('finds the routes and the calls (so the patterns still match the code)', () => {
    expect(routes.has('GET /v1/courses')).toBe(true);
    expect(calls.has('GET /v1/courses')).toBe(true);
    expect(unreadable, 'Write these paths inline, as a string or template').toEqual([]);
  });

  it('calls only routes the API has, apart from the listed ones', () => {
    const missing = [...calls]
      .filter(([call]) => !routes.has(call) && !(call in NOT_IN_API_YET))
      .map(([call, file]) => `${call} (lib/api/${file})`);
    expect(missing, 'The website calls routes the API does not have').toEqual([]);
  });

  it('lists no call that the API now serves or the website no longer makes', () => {
    const stale = Object.entries(NOT_IN_API_YET)
      .filter(([call]) => routes.has(call) || !calls.has(call))
      .map(([call, issue]) => `${call} (${issue})`);
    expect(stale, 'Delete these lines from NOT_IN_API_YET').toEqual([]);
  });
});
