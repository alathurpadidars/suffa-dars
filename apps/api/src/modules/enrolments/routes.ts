import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { requestLocale } from '../../core/locale';
import {
  CreateEnrolmentRequest,
  EnrolByHandRequest,
  Enrolment,
  ListEnrolmentsResponse,
  ListStaffEnrolmentsQuery,
  StaffEnrolmentPage,
} from './schemas';
import {
  createMyEnrolment,
  enrolByHand,
  listEnrolmentsForStaff,
  listMyEnrolments,
} from './service';

export const enrolmentRoutes: FastifyPluginAsyncZod = async (app) => {
  // A student's own data: never kept by a browser cache or a proxy.
  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
    reply.header('vary', 'Accept-Language');
  });

  app.post(
    '/v1/me/enrolments',
    {
      schema: {
        tags: ['enrolments'],
        summary: 'Choose a course, its subjects and a plan; waits for payment',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        body: CreateEnrolmentRequest,
        response: {
          200: Enrolment,
          201: Enrolment,
          400: Problem,
          401: Problem,
          403: Problem,
          409: Problem,
        },
      },
    },
    async (request, reply) => {
      const { enrolment, created } = await createMyEnrolment(
        app.db,
        request.user,
        request.body,
        requestLocale(request),
      );
      return reply.status(created ? 201 : 200).send(enrolment);
    },
  );

  app.get(
    '/v1/me/enrolments',
    {
      schema: {
        tags: ['enrolments'],
        summary: 'My enrolments, newest first',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        response: { 200: ListEnrolmentsResponse, 401: Problem },
      },
    },
    async (request) => ({
      items: await listMyEnrolments(app.db, request.user, requestLocale(request)),
    }),
  );

  app.post(
    '/v1/admin/enrolments',
    {
      schema: {
        tags: ['enrolments', 'admin'],
        summary:
          'Staff: enrol a student by hand (paid ADSA directly, or a free place), with a reason',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        body: EnrolByHandRequest,
        response: {
          200: Enrolment,
          201: Enrolment,
          400: Problem,
          401: Problem,
          403: Problem,
          404: Problem,
          409: Problem,
        },
      },
    },
    async (request, reply) => {
      const { enrolment, created } = await enrolByHand(app.db, request.user, request.body, {
        ip: request.ip,
        locale: requestLocale(request),
      });
      // After the commit: the welcome email (notifications module).
      app.events.emit('enrolment.activated', {
        enrolmentId: enrolment.id,
        userId: request.body.userId,
        source: request.body.source,
      });
      return reply.status(created ? 201 : 200).send(enrolment);
    },
  );

  app.get(
    '/v1/admin/enrolments',
    {
      schema: {
        tags: ['enrolments', 'admin'],
        summary: 'Staff: enrolments, newest first, by status, course or person (cursor paging)',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        querystring: ListStaffEnrolmentsQuery,
        response: { 200: StaffEnrolmentPage, 400: Problem, 401: Problem, 403: Problem },
      },
    },
    async (request) =>
      listEnrolmentsForStaff(app.db, request.user, request.query, {
        ip: request.ip,
        locale: requestLocale(request),
      }),
  );
};
