import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { Account } from './schemas';
import { getAccount } from './service';

export const userRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/v1/me/account',
    {
      schema: {
        tags: ['users'],
        summary: 'The signed-in account and its permissions',
        security: [{ firebaseIdToken: [] }],
        response: { 200: Account, 401: Problem, 409: Problem },
      },
    },
    async (request, reply) => {
      // Personal data: never kept by a browser cache or a proxy.
      reply.header('cache-control', 'no-store');
      return getAccount(app.db, request.user);
    },
  );
};
