import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  Account,
  Consent,
  ListUsersQuery,
  Profile,
  RecordConsentRequest,
  SaveProfileRequest,
  UserDetail,
  UserPage,
} from './schemas';
import {
  getAccount,
  getMyProfile,
  getUserForStaff,
  listUsers,
  recordMyConsent,
  saveMyProfile,
} from './service';

export const userRoutes: FastifyPluginAsyncZod = async (app) => {
  // Personal data: never kept by a browser cache or a proxy.
  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
  });

  app.get(
    '/v1/me/account',
    {
      schema: {
        tags: ['users'],
        summary: 'The signed-in account and its permissions',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        response: { 200: Account, 401: Problem, 409: Problem },
      },
    },
    async (request) => getAccount(app.db, request.user),
  );

  app.get(
    '/v1/me/profile',
    {
      schema: {
        tags: ['users'],
        summary: 'My sign-up details and consents (404 PROFILE_NOT_FOUND until saved)',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        response: { 200: Profile, 401: Problem, 404: Problem },
      },
    },
    async (request) => getMyProfile(app.db, request.user),
  );

  app.put(
    '/v1/me/profile',
    {
      schema: {
        tags: ['users'],
        summary: 'Save my sign-up details; the gender is locked once saved',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        body: SaveProfileRequest,
        response: { 200: Profile, 400: Problem, 401: Problem, 403: Problem, 409: Problem },
      },
    },
    async (request) => saveMyProfile(app.db, request.user, request.body),
  );

  app.post(
    '/v1/me/consents',
    {
      schema: {
        tags: ['users'],
        summary: 'Agree to a policy version (the same version again changes nothing)',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        body: RecordConsentRequest,
        response: { 200: Consent, 201: Consent, 400: Problem, 401: Problem },
      },
    },
    async (request, reply) => {
      const { consent, created } = await recordMyConsent(
        app.db,
        request.user,
        request.body,
        request.ip,
      );
      return reply.status(created ? 201 : 200).send(consent);
    },
  );

  app.get(
    '/v1/admin/users',
    {
      schema: {
        tags: ['users', 'admin'],
        summary: 'Staff: find people by name, email or phone number (cursor paging)',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        querystring: ListUsersQuery,
        response: { 200: UserPage, 400: Problem, 401: Problem, 403: Problem },
      },
    },
    async (request) => listUsers(app.db, request.user, request.query, request.ip),
  );

  app.get(
    '/v1/admin/users/:userId',
    {
      schema: {
        tags: ['users', 'admin'],
        summary: 'Staff: one person, with where they live, their consents and roles',
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        params: z.object({ userId: z.uuid() }),
        response: { 200: UserDetail, 400: Problem, 401: Problem, 403: Problem, 404: Problem },
      },
    },
    async (request) => getUserForStaff(app.db, request.user, request.params.userId, request.ip),
  );
};
