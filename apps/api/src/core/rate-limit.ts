import rateLimit from '@fastify/rate-limit';
import fp from 'fastify-plugin';
import { ApiProblem, CoreCode } from './errors';

/**
 * Limits how many requests one internet address can make in a minute, so
 * nobody can flood the API with sign-in tokens or database work.
 *
 * It is added as an app-wide `onRequest` hook and registered BEFORE sign-in
 * (core/auth.ts): a flood is refused before any token is checked or the
 * database is asked. (The plugin's own `global` mode would run per route,
 * after sign-in.) A refused request answers 429 problem+json with code
 * RATE_LIMITED and a `retry-after` header in seconds.
 *
 * Counts are kept in this API process's memory: enough for one process.
 * TODO(lead): when the hosting is chosen (docs/decision-log.md D-12):
 * - set Fastify `trustProxy` for the host's proxy, so the limit counts the
 *   student's address and not the proxy's;
 * - with more than one API process, keep the counts in PostgreSQL (no Redis,
 *   ADR 0013);
 * - tune RATE_LIMIT_PER_MINUTE: many phones on one mobile network can share
 *   one address.
 */
export const rateLimitPlugin = fp<{ perMinute: number }>(
  async (app, { perMinute }) => {
    await app.register(rateLimit, {
      global: false,
      max: perMinute,
      timeWindow: '1 minute',
      errorResponseBuilder: (_request, context) =>
        new ApiProblem({
          status: context.statusCode,
          code: CoreCode.rateLimited,
          title: 'Too many requests',
          detail: `Too many requests from this address. Try again in ${context.after}.`,
        }),
    });
    app.addHook('onRequest', app.rateLimit());
  },
  { name: 'suffa-rate-limit' },
);
