import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

/**
 * One thing the API needs before it can serve requests, e.g. the database.
 * `check` throws when it is not ready. packages/db adds the database check.
 */
export type ReadinessCheck = {
  name: string;
  check: () => Promise<void>;
};

const HealthResponse = z.object({ status: z.literal('ok') });

const ReadyResponse = z.object({
  status: z.enum(['ready', 'not_ready']),
  checks: z.array(z.object({ name: z.string(), ok: z.boolean() })),
});

/**
 * GET /healthz: the process is up (for restarts).
 * GET /readyz: everything in `checks` answers (for sending traffic).
 * Paths as in docs/13-backend-api.md §4. Neither needs sign-in, and neither shows
 * error details: those go to the log.
 */
export const healthRoutes: FastifyPluginAsyncZod<{ checks: ReadinessCheck[] }> = async (
  app,
  { checks },
) => {
  app.get(
    '/healthz',
    { schema: { tags: ['health'], response: { 200: HealthResponse } } },
    async () => ({ status: 'ok' as const }),
  );

  app.get(
    '/readyz',
    { schema: { tags: ['health'], response: { 200: ReadyResponse, 503: ReadyResponse } } },
    async (request, reply) => {
      const results = await Promise.all(
        checks.map(async ({ name, check }) => {
          try {
            await check();
            return { name, ok: true };
          } catch (err) {
            request.log.warn({ err, check: name }, 'Readiness check failed');
            return { name, ok: false };
          }
        }),
      );
      const ready = results.every((result) => result.ok);
      return reply
        .status(ready ? 200 : 503)
        .send({ status: ready ? 'ready' : 'not_ready', checks: results });
    },
  );
};
