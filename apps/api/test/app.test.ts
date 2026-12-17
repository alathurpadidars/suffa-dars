import { requiredText } from '@suffa/contracts/common';
import { Problem } from '@suffa/contracts/problem';
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import type { App } from '../src/app';
import { ApiProblem } from '../src/core/errors';
import { buildTestApp, sharedTestDatabase } from './helpers';

let app: App | undefined;
afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe('health', () => {
  it('answers /healthz and sends a request id', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/healthz' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok' });
    expect(res.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('is ready when the database answers', async () => {
    const database = await sharedTestDatabase();
    app = await buildTestApp({
      db: database.db,
      readinessChecks: [{ name: 'database', check: database.ping }],
    });
    const res = await app.inject({ method: 'GET', url: '/readyz' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ready', checks: [{ name: 'database', ok: true }] });
  });

  it('is ready when every check answers, and 503 when one fails', async () => {
    app = await buildTestApp({
      readinessChecks: [
        { name: 'database', check: async () => {} },
        {
          name: 'storage',
          check: async () => {
            throw new Error('down');
          },
        },
      ],
    });
    const res = await app.inject({ method: 'GET', url: '/readyz' });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toEqual({
      status: 'not_ready',
      checks: [
        { name: 'database', ok: true },
        { name: 'storage', ok: false },
      ],
    });
  });

  it('keeps a well-formed incoming request id and replaces a bad one', async () => {
    app = await buildTestApp();
    const kept = await app.inject({
      method: 'GET',
      url: '/healthz',
      headers: { 'x-request-id': 'web-1234abcd' },
    });
    expect(kept.headers['x-request-id']).toBe('web-1234abcd');
    const replaced = await app.inject({
      method: 'GET',
      url: '/healthz',
      headers: { 'x-request-id': '<script>' },
    });
    expect(replaced.headers['x-request-id']).not.toBe('<script>');
  });
});

describe('errors are problem+json', () => {
  async function appWithTestRoutes() {
    const built = await buildTestApp();
    built.post(
      '/test/names',
      { schema: { body: z.object({ name: requiredText(20) }) } },
      async () => ({ ok: true }),
    );
    built.get('/test/conflict', async () => {
      throw new ApiProblem({ status: 409, code: 'TEST_CONFLICT', title: 'Already there' });
    });
    built.get('/test/crash', async () => {
      throw new Error('database password is hunter2');
    });
    return built;
  }

  it('answers an unknown route with 404 NOT_FOUND', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/v1/nothing-here' });
    expect(res.statusCode).toBe(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    const body = Problem.parse(res.json());
    expect(body.code).toBe('NOT_FOUND');
    expect(body.traceId).toBe(res.headers['x-request-id']);
  });

  it('lists invalid fields with their stable codes', async () => {
    app = await appWithTestRoutes();
    const res = await app.inject({ method: 'POST', url: '/test/names', payload: { name: '  ' } });
    expect(res.statusCode).toBe(400);
    expect(Problem.parse(res.json())).toMatchObject({
      code: 'VALIDATION_FAILED',
      errors: [{ field: 'name', code: 'required' }],
    });
  });

  it('answers an ApiProblem with its own status and code', async () => {
    app = await appWithTestRoutes();
    const res = await app.inject({ method: 'GET', url: '/test/conflict' });
    expect(res.statusCode).toBe(409);
    expect(Problem.parse(res.json())).toMatchObject({
      code: 'TEST_CONFLICT',
      title: 'Already there',
    });
  });

  it('hides the details of an unexpected error', async () => {
    app = await appWithTestRoutes();
    const res = await app.inject({ method: 'GET', url: '/test/crash' });
    expect(res.statusCode).toBe(500);
    expect(res.json().code).toBe('INTERNAL_ERROR');
    expect(res.body).not.toContain('hunter2');
  });

  it('answers malformed JSON with 400', async () => {
    app = await appWithTestRoutes();
    const res = await app.inject({
      method: 'POST',
      url: '/test/names',
      headers: { 'content-type': 'application/json' },
      payload: '{"name":',
    });
    expect(res.statusCode).toBe(400);
    expect(res.headers['content-type']).toContain('application/problem+json');
  });
});

describe('CORS', () => {
  it('lets the website call the API with cookies', async () => {
    app = await buildTestApp();
    const res = await app.inject({
      method: 'OPTIONS',
      url: '/healthz',
      headers: { origin: 'http://localhost:3000', 'access-control-request-method': 'POST' },
    });
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('does not allow any other site', async () => {
    app = await buildTestApp();
    const res = await app.inject({
      method: 'OPTIONS',
      url: '/healthz',
      headers: { origin: 'https://example.com', 'access-control-request-method': 'POST' },
    });
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('OpenAPI', () => {
  it('describes the routes from their Zod schemas', async () => {
    app = await buildTestApp();
    await app.ready();
    const spec = app.swagger() as { openapi: string; paths: Record<string, unknown> };
    expect(spec.openapi).toMatch(/^3\./);
    expect(Object.keys(spec.paths)).toEqual(expect.arrayContaining(['/healthz', '/readyz']));
  });
});
