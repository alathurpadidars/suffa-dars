import { Problem } from '@suffa/contracts/problem';
import type { z } from 'zod';
import { ApiError, NETWORK_ERROR, UNEXPECTED_RESPONSE } from './api-error';

export type HttpClient = {
  get<T>(path: string, schema: z.ZodType<T>): Promise<T>;
  /** `body` undefined sends no body. `headers` adds headers, e.g. the CSRF token. */
  send<T>(
    method: 'POST' | 'PUT',
    path: string,
    body: unknown,
    schema: z.ZodType<T>,
    headers?: Record<string, string>,
  ): Promise<T>;
};

/**
 * Calls the Fastify API with the session cookie (docs/12-frontend.md section 5),
 * turns problem+json into ApiError, and checks every response against its contract.
 */
export function createHttpClient(
  baseUrl: string,
  fetchImpl: typeof fetch = (input, init) => fetch(input, init),
): HttpClient {
  async function call<T>(
    method: 'GET' | 'POST' | 'PUT',
    path: string,
    schema: z.ZodType<T>,
    body?: unknown,
    extraHeaders: Record<string, string> = {},
  ): Promise<T> {
    let response: Response;
    try {
      response = await fetchImpl(new URL(path, baseUrl), {
        method,
        credentials: 'include',
        headers:
          body === undefined
            ? { accept: 'application/json', ...extraHeaders }
            : { accept: 'application/json', 'content-type': 'application/json', ...extraHeaders },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError({ title: 'Network error', status: 0, code: NETWORK_ERROR });
    }

    const payload: unknown =
      response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      const problem = Problem.safeParse(payload);
      throw new ApiError(
        problem.success
          ? problem.data
          : { title: 'Request failed', status: response.status, code: `HTTP_${response.status}` },
      );
    }

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new ApiError({
        title: 'Unexpected response',
        status: response.status,
        code: UNEXPECTED_RESPONSE,
      });
    }
    return parsed.data;
  }

  return {
    get: (path, schema) => call('GET', path, schema),
    send: (method, path, body, schema, headers) => call(method, path, schema, body, headers),
  };
}

/** Encodes one path segment, e.g. an id from the address bar. */
export const segment = (value: string) => encodeURIComponent(value);
