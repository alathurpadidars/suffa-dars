import { describe, expect, it } from 'vitest';
import { createHttpAdminClassesApi } from './admin-classes.http';
import { NETWORK_ERROR, UNEXPECTED_RESPONSE } from './api-error';

const BASE = 'http://localhost:4000';

function respond(status: number, body: unknown): typeof fetch {
  return async () => new Response(JSON.stringify(body), { status });
}

describe('HTTP admin classes adapter', () => {
  it('sends the session cookie and reads the contract shape', async () => {
    let seen: { url: string; init?: RequestInit } | undefined;
    const api = createHttpAdminClassesApi(BASE, async (input, init) => {
      seen = { url: String(input), init };
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    });
    expect(await api.listClasses()).toEqual([]);
    expect(seen?.url).toBe(`${BASE}/v1/admin/classes`);
    expect(seen?.init?.credentials).toBe('include');
  });

  it('turns problem+json into an ApiError with field errors', async () => {
    const api = createHttpAdminClassesApi(
      BASE,
      respond(400, {
        title: 'The class is not valid',
        status: 400,
        code: 'VALIDATION_FAILED',
        errors: [{ field: 'mediaRef', code: 'required' }],
      }),
    );
    await expect(api.getClass('x')).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      fieldErrors: [{ field: 'mediaRef', code: 'required' }],
    });
  });

  it('reports a body that breaks the contract', async () => {
    const api = createHttpAdminClassesApi(BASE, respond(200, { items: [{ id: 1 }] }));
    await expect(api.listClasses()).rejects.toMatchObject({ code: UNEXPECTED_RESPONSE });
  });

  it('reports a request that never reached the API', async () => {
    const api = createHttpAdminClassesApi(BASE, async () => {
      throw new TypeError('fetch failed');
    });
    await expect(api.listSubjects()).rejects.toMatchObject({ code: NETWORK_ERROR, status: 0 });
  });
});
