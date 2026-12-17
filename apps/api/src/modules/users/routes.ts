import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { Account, Consent, Profile, RecordConsentRequest, SaveProfileRequest } from './schemas';
import { getAccount, getMyProfile, recordMyConsent, saveMyProfile } from './service';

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
};
