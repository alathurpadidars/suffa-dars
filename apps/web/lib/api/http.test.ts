import { describe, expect, it } from 'vitest';
import { z } from 'zod';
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
