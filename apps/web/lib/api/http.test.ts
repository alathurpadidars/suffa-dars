import { CSRF_HEADER } from '@suffa/contracts/auth';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { NETWORK_ERROR, TIMEOUT_ERROR, UNEXPECTED_RESPONSE } from './api-error';
import { createHttpClient, type HttpClientOptions } from './http';

const BASE = 'http://localhost:4000';
const Ok = z.object({ ok: z.boolean() });

/** A client whose fetch records what it was asked for. */
function recordingClient(options?: HttpClientOptions) {
  const seen: { url: string; init?: RequestInit }[] = [];
  const client = createHttpClient(
    BASE,
    async (input, init) => {
      seen.push({ url: String(input), init });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    },
    options,
  );
  return { client, seen };
}

const header = (init: RequestInit | undefined, name: string) =>
  (init?.headers as Record<string, string> | undefined)?.[name];

describe('HTTP client', () => {
  it('by default sends the session cookie and no language', async () => {
    const { client, seen } = recordingClient();
    await client.get('/v1/x', Ok);
    expect(seen[0]?.init?.credentials).toBe('include');
    expect(header(seen[0]?.init, 'accept')).toBe('application/json');
    expect(header(seen[0]?.init, 'accept-language')).toBeUndefined();
    expect(seen[0]?.init).not.toHaveProperty('next');
  });

  it('asks for the page language with Accept-Language', async () => {
    const { client, seen } = recordingClient({ locale: 'ml' });
    await client.get('/v1/x', Ok);
    await client.send('POST', '/v1/x', { a: 1 }, Ok);
    expect(header(seen[0]?.init, 'accept-language')).toBe('ml');
    expect(header(seen[1]?.init, 'accept-language')).toBe('ml');
    expect(header(seen[1]?.init, 'content-type')).toBe('application/json');
  });

  it('adds the headers of one request, such as the CSRF token, to the others', async () => {
    const { client, seen } = recordingClient({ locale: 'en' });
    await client.send('POST', '/v1/x', undefined, Ok, { [CSRF_HEADER]: 'test-token' });
    expect(header(seen[0]?.init, CSRF_HEADER)).toBe('test-token');
    expect(header(seen[0]?.init, 'accept-language')).toBe('en');
    expect(header(seen[0]?.init, 'content-type')).toBeUndefined();
    expect(seen[0]?.init?.body).toBeUndefined();
  });

  it('can leave the session cookie out for public server requests', async () => {
    const { client, seen } = recordingClient({ credentials: 'omit' });
    await client.get('/v1/x', Ok);
    expect(seen[0]?.init?.credentials).toBe('omit');
  });

  it('passes the server cache settings to reads only', async () => {
    const next = { revalidate: 60, tags: ['catalogue'] };
    const { client, seen } = recordingClient({ next });
    await client.get('/v1/x', Ok);
    await client.send('PUT', '/v1/x', {}, Ok);
    expect(seen[0]?.init).toMatchObject({ next });
    expect(seen[1]?.init).not.toHaveProperty('next');
  });
});

// Test stand-ins for the network: each is one way a request can go wrong.
const TIMEOUT = 8000;
const ok = () => new Response(JSON.stringify({ ok: true }), { status: 200 });
/** A request that never gets an answer and ignores the abort signal (as Next.js's
 * refresh of stale cached data does). */
const neverAnswers: typeof fetch = () => new Promise<Response>(() => {});
/** A request that never gets an answer but stops when its signal is aborted. */
const abortable: typeof fetch = (_input, init) =>
  new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
  });
/** Headers arrive, then the body stops halfway. */
const bodyStops: typeof fetch = async () =>
  new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"ok":'));
      },
    }),
    { status: 200 },
  );

describe('HTTP client time limit', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Starts a request and records when it settles, without an unhandled rejection. */
  function start(fetchImpl: typeof fetch, options: HttpClientOptions = { timeoutMs: TIMEOUT }) {
    const client = createHttpClient(BASE, fetchImpl, options);
    const outcome: { settled: boolean; value?: unknown; error?: unknown } = { settled: false };
    const done = client.get('/v1/x', Ok).then(
      (value) => Object.assign(outcome, { settled: true, value }),
      (error: unknown) => Object.assign(outcome, { settled: true, error }),
    );
    return { outcome, done };
  }

  it('answers as before when the API is in time, and stops its timer', async () => {
    vi.useFakeTimers();
    const { client, seen } = recordingClient({ timeoutMs: TIMEOUT });
    expect(await client.get('/v1/x', Ok)).toEqual({ ok: true });
    expect(seen[0]?.init?.signal).toBeInstanceOf(AbortSignal);
    expect(seen[0]?.init?.signal?.aborted).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('sets no time limit and no signal when none is asked for (the browser screens)', async () => {
    vi.useFakeTimers();
    const { client, seen } = recordingClient();
    await client.get('/v1/x', Ok);
    expect(seen[0]?.init).not.toHaveProperty('signal');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the language, cookie choice and cache settings next to the signal', async () => {
    const next = { revalidate: 60, tags: ['catalogue'] };
    const { client, seen } = recordingClient({
      locale: 'ml',
      credentials: 'omit',
      next,
      timeoutMs: TIMEOUT,
    });
    await client.get('/v1/x', Ok);
    expect(seen[0]?.init).toMatchObject({ credentials: 'omit', next });
    expect(header(seen[0]?.init, 'accept-language')).toBe('ml');
  });

  it('gives up on a request that never answers, even one that ignores the abort', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const { outcome, done } = start((input, init) => {
      signal = init?.signal ?? undefined;
      return neverAnswers(input, init);
    });

    await vi.advanceTimersByTimeAsync(TIMEOUT - 1);
    expect(outcome.settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await done;

    expect(outcome.error).toMatchObject({ name: 'ApiError', code: TIMEOUT_ERROR, status: 0 });
    expect(signal?.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('aborts a request that listens to its signal', async () => {
    vi.useFakeTimers();
    const { outcome, done } = start(abortable);
    await vi.advanceTimersByTimeAsync(TIMEOUT);
    await done;
    expect(outcome.error).toMatchObject({ code: TIMEOUT_ERROR });
  });

  it('counts the body too: a body that stops arriving is a timeout', async () => {
    vi.useFakeTimers();
    const { outcome, done } = start(bodyStops);
    await vi.advanceTimersByTimeAsync(TIMEOUT);
    await done;
    expect(outcome.error).toMatchObject({ code: TIMEOUT_ERROR });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('without a time limit, still waits for a slow API (no timer of its own)', async () => {
    vi.useFakeTimers();
    const { outcome } = start(neverAnswers, {});
    await vi.advanceTimersByTimeAsync(TIMEOUT * 10);
    expect(outcome.settled).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('still reports a network failure as a network error, not a timeout', async () => {
    vi.useFakeTimers();
    const { outcome, done } = start(async () => {
      throw new TypeError('fetch failed');
    });
    await done;
    expect(outcome.error).toMatchObject({ code: NETWORK_ERROR });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the API problem of a failed request', async () => {
    const problem = { title: 'Course not found', status: 404, code: 'COURSE_NOT_FOUND' };
    const { outcome, done } = start(
      async () => new Response(JSON.stringify(problem), { status: 404 }),
    );
    await done;
    expect(outcome.error).toMatchObject({ status: 404, code: 'COURSE_NOT_FOUND' });
  });

  it('keeps reporting a body that is not JSON as an unexpected response', async () => {
    const { outcome, done } = start(async () => new Response('<html>', { status: 200 }));
    await done;
    expect(outcome.error).toMatchObject({ code: UNEXPECTED_RESPONSE });
  });

  it('leaves no unhandled rejection behind when the time runs out', async () => {
    vi.useFakeTimers();
    const unhandled: unknown[] = [];
    const listener = (reason: unknown) => unhandled.push(reason);
    process.on('unhandledRejection', listener);
    try {
      const slow = start(neverAnswers);
      const stops = start(bodyStops);
      const fine = start(async () => ok());
      await vi.advanceTimersByTimeAsync(TIMEOUT);
      await Promise.all([slow.done, stops.done, fine.done]);
      expect(fine.outcome.value).toEqual({ ok: true });
      // Rejections are reported after a macrotask; give them the chance.
      vi.useRealTimers();
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(unhandled).toEqual([]);
    } finally {
      process.off('unhandledRejection', listener);
    }
  });
});
