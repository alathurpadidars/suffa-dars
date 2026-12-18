import { AuthProblemCode, CSRF_HEADER, Session } from '@suffa/contracts/auth';
import type { z } from 'zod';
import { ApiError } from './api-error';
import type { HttpClient } from './http';

/**
 * The session cookie's CSRF token for one adapter (@suffa/contracts/auth). It
 * lives in memory only: after a page reload it is fetched again from
 * GET /v1/auth/session, and a change refused with 403 CSRF_FAILED is tried once
 * more with a fresh token.
 */
export function createCsrf(http: HttpClient) {
  let token: string | null = null;

  async function fresh(): Promise<string> {
    token = (await http.get('/v1/auth/session', Session)).csrfToken;
    return token;
  }

  return {
    remember(csrfToken: string | null) {
      token = csrfToken;
    },
    /** A request that changes data, with the CSRF token. `body` undefined sends none. */
    async change<T>(
      method: 'POST' | 'PUT',
      path: string,
      body: unknown,
      schema: z.ZodType<T>,
    ): Promise<T> {
      const current = token ?? (await fresh());
      try {
        return await http.send(method, path, body, schema, { [CSRF_HEADER]: current });
      } catch (err) {
        if (!(err instanceof ApiError && err.code === AuthProblemCode.csrfFailed)) throw err;
        return http.send(method, path, body, schema, { [CSRF_HEADER]: await fresh() });
      }
    },
  };
}

/** `path?a=1&b=2`, leaving out empty values. */
export function withQuery(path: string, query: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}
