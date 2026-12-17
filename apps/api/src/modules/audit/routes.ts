import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { AuditPage, ListAuditQuery } from './schemas';
import { listAudit } from './service';

export const auditRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/v1/admin/audit',
    {
      schema: {
        tags: ['audit', 'admin'],
        summary: 'Staff: the audit log, newest first (cursor paging)',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        querystring: ListAuditQuery,
        response: { 200: AuditPage, 400: Problem, 401: Problem, 403: Problem },
      },
    },
    async (request, reply) => {
      reply.header('cache-control', 'no-store');
      return listAudit(app.db, request.user, request.query);
    },
  );
};
