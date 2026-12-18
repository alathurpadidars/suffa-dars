import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { ApiProblem } from '../../core/errors';
import { requestLocale } from '../../core/locale';
import {
  assertAllowedOrigin,
  CSRF_COOKIE,
  clearSessionCookies,
  newCsrfToken,
  setCsrfCookie,
  setSessionCookies,
} from '../../core/session';
import {
  CheckEmailCodeRequest,
  CreateSessionRequest,
  EmailCodeSent,
  EmailCodeSignIn,
  SendEmailCodeRequest,
  Session,
} from './schemas';
import { checkEmailCode, sendEmailCode, startSession } from './service';

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/v1/auth/session',
    {
      // Starts a session, so there is no CSRF token yet: the Origin check guards it.
      config: { csrf: false },
      schema: {
        tags: ['auth'],
        summary: 'Sign in on the website: a Firebase ID token for a session cookie',
        body: CreateSessionRequest,
        response: { 200: Session, 400: Problem, 401: Problem, 403: Problem, 409: Problem },
      },
    },
    async (request, reply) => {
      assertAllowedOrigin(request, app.allowedOrigins);
      const created = await startSession(app.db, app.signIn, request.body.idToken);
      setSessionCookies(reply, created);
      reply.header('cache-control', 'no-store');
      return { csrfToken: created.csrfToken, expiresAt: created.expiresAt.toISOString() };
    },
  );

  app.get(
    '/v1/auth/session',
    {
      schema: {
        tags: ['auth'],
        summary: 'The current website session and its CSRF token',
        response: { 200: Session, 401: Problem },
      },
    },
    async (request, reply) => {
      reply.header('cache-control', 'no-store');
      const until = request.signedInUntil;
      if (request.signedInWith !== 'session' || until === null) {
        throw ApiProblem.unauthenticated();
      }
      let csrfToken = request.cookies[CSRF_COOKIE];
      if (!csrfToken) {
        csrfToken = newCsrfToken();
        setCsrfCookie(reply, csrfToken, until.getTime() - Date.now());
      }
      return { csrfToken, expiresAt: until.toISOString() };
    },
  );

  app.post(
    '/v1/auth/sign-out',
    {
      // A page that lost its CSRF token must still be able to sign out.
      config: { csrf: false },
      schema: {
        tags: ['auth'],
        summary: 'Sign out on every device, and remove the session cookies',
        response: { 204: z.null(), 403: Problem },
      },
    },
    async (request, reply) => {
      if (request.signedInWith !== 'bearer') assertAllowedOrigin(request, app.allowedOrigins);
      // Ends the session everywhere, so a copied cookie stops working too.
      if (request.user) await app.signIn.revokeSessions(request.user.firebaseUid);
      clearSessionCookies(reply);
      return reply.status(204).send(null);
    },
  );

  app.post(
    '/v1/auth/email-codes',
    {
      // Before sign-in, from the website or the app: no session, so no CSRF token.
      config: { csrf: false },
      schema: {
        tags: ['auth'],
        summary: 'Email a 6-digit sign-in code',
        body: SendEmailCodeRequest,
        response: { 202: EmailCodeSent, 400: Problem, 429: Problem, 503: Problem },
      },
    },
    async (request, reply) => {
      const sent = await sendEmailCode(app.db, app.email, {
        address: request.body.email,
        locale: requestLocale(request),
      });
      return reply.status(202).send(sent);
    },
  );

  app.post(
    '/v1/auth/email-codes/check',
    {
      config: { csrf: false },
      schema: {
        tags: ['auth'],
        summary: 'Check an email code; answers a Firebase custom token to sign in with',
        body: CheckEmailCodeRequest,
        response: { 200: EmailCodeSignIn, 400: Problem, 429: Problem },
      },
    },
    async (request, reply) => {
      reply.header('cache-control', 'no-store');
      return checkEmailCode(app.db, app.signIn, {
        address: request.body.email,
        code: request.body.code,
      });
    },
  );
};
