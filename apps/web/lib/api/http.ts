import { Problem } from '@suffa/contracts/problem';
import type { z } from 'zod';
import { ApiError, NETWORK_ERROR, TIMEOUT_ERROR, UNEXPECTED_RESPONSE } from './api-error';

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

/** Settings for one client. The defaults suit the browser calling the API as the user. */
export type HttpClientOptions = {
  /**
   * The language the API should answer in (`Accept-Language`). The API sends titles
   * in Malayalam or English and falls back to Malayalam when this is missing.
   */
  locale?: string;
  /**
   * Whether to send the session cookie. `'include'` (the default) for the browser;
   * `'omit'` for public requests made on the server, so nothing personal is cached.
   */
  credentials?: RequestCredentials;
  /**
   * Next.js server cache settings for GET requests (`revalidate`, `tags`). Ignored
   * in the browser. Never use it for a request that sends the session cookie.
   */
  next?: NextFetchRequestConfig;
  /**
   * Gives up after this many milliseconds, counted from the start of the request to
   * the end of its body, with an ApiError whose code is TIMEOUT_ERROR. No retry.
   * Unset (the default, used by the browser screens) means no time limit of our own.
   */
  timeoutMs?: number;
};

/**
 * The time limit of one request. When it runs out, it aborts the request's signal and
 * makes `race` reject, so the caller stops waiting even when the request ignores the
 * signal.
 *
 * Next.js leaves the signal out of a fetch it makes to refresh stale cached data
 * (node_modules/next/dist/server/lib/patch-fetch.js, "don't pass through signal when
 * revalidating"), and a time-based ISR refresh of a page waits for that fetch. There the
 * abort cannot stop the network request: `race` only stops this client waiting for it.
 * The request itself then ends when the API answers or when Node's own fetch time limits
 * end it.
 */
type Deadline = {
  signal: AbortSignal;
  /** Whether the time ran out. */
  readonly expired: boolean;
  race<T>(work: Promise<T>): Promise<T>;
  /** Stops the timer. Call it once the request is finished, whatever the outcome. */
  clear(): void;
};

function timeoutError(): ApiError {
  return new ApiError({ title: 'Request timed out', status: 0, code: TIMEOUT_ERROR });
}

function startDeadline(ms: number): Deadline {
  const controller = new AbortController();
  let rejectExpired: (error: ApiError) => void = () => {};
  const expired = new Promise<never>((_, reject) => {
    rejectExpired = reject;
  });
  // `race` handles this rejection; this keeps it from being reported as unhandled when
  // the time runs out between two races.
  expired.catch(() => {});
  const timer = setTimeout(() => {
    const error = timeoutError();
    controller.abort(error);
    rejectExpired(error);
  }, ms);
  return {
    signal: controller.signal,
    get expired() {
      return controller.signal.aborted;
    },
    race: (work) => Promise.race([work, expired]),
    clear: () => clearTimeout(timer),
  };
}

/**
 * Calls the Fastify API with the session cookie (docs/12-frontend.md section 5),
 * turns problem+json into ApiError, and checks every response against its contract.
 */
export function createHttpClient(
  baseUrl: string,
  fetchImpl: typeof fetch = (input, init) => fetch(input, init),
  options: HttpClientOptions = {},
): HttpClient {
  const { locale, credentials = 'include', next, timeoutMs } = options;

  async function call<T>(
    method: 'GET' | 'POST' | 'PUT',
    path: string,
    schema: z.ZodType<T>,
    body?: unknown,
    extraHeaders: Record<string, string> = {},
  ): Promise<T> {
    const deadline = timeoutMs === undefined ? undefined : startDeadline(timeoutMs);
    try {
      return await request(method, path, schema, body, extraHeaders, deadline);
    } finally {
      deadline?.clear();
    }
  }

  async function request<T>(
    method: 'GET' | 'POST' | 'PUT',
    path: string,
    schema: z.ZodType<T>,
    body: unknown,
    extraHeaders: Record<string, string>,
    deadline: Deadline | undefined,
  ): Promise<T> {
    const headers: Record<string, string> = { accept: 'application/json' };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (locale) headers['accept-language'] = locale;
    // Headers for one request, e.g. the CSRF token on a POST (they win over the above).
    Object.assign(headers, extraHeaders);
    const wait = <R>(work: Promise<R>) => (deadline ? deadline.race(work) : work);

    let response: Response;
    try {
      response = await wait(
        fetchImpl(new URL(path, baseUrl), {
          method,
          credentials,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          // Only reads may be cached; a change always goes to the API.
          ...(next && method === 'GET' ? { next } : {}),
          ...(deadline ? { signal: deadline.signal } : {}),
        }),
      );
    } catch {
      if (deadline?.expired) throw timeoutError();
      throw new ApiError({ title: 'Network error', status: 0, code: NETWORK_ERROR });
    }

    let payload: unknown = null;
    if (response.status !== 204) {
      try {
        payload = await wait(response.json());
      } catch {
        // A body that stops arriving is a timeout; one that is not JSON is checked below.
        if (deadline?.expired) throw timeoutError();
      }
    }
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
