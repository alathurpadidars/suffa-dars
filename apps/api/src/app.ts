import { randomUUID } from 'node:crypto';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { Db } from '@suffa/db';
import Fastify, { type FastifyServerOptions, LogController } from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { authPlugin, type SignInProvider } from './core/auth';
import { dbPlugin } from './core/db';
import { registerErrorHandling } from './core/errors';
import { eventsPlugin } from './core/events';
import { healthRoutes, type ReadinessCheck } from './core/health';
import { providersPlugin } from './core/providers';
import { rateLimitPlugin } from './core/rate-limit';
import type { Env } from './env';
import { auditModule } from './modules/audit';
import { authModule } from './modules/auth';
import { coursesModule } from './modules/courses';
import { enrolmentsModule } from './modules/enrolments';
import { mediaModule } from './modules/media';
import { notificationsModule } from './modules/notifications';
import { paymentsModule } from './modules/payments';
import { usersModule } from './modules/users';
import type { EmailProvider } from './providers/email';
import type { Razorpay } from './providers/razorpay';
import type { Storage } from './providers/storage';
import { createLaptopVideo, type VideoProvider } from './providers/video';

export type BuildAppOptions = {
  env: Env;
  /** The database every module uses (createDatabase(), or createTestDatabase() in tests). */
  db: Db;
  /** Firebase sign-in: tokens and session cookies. A stand-in in tests (test/helpers.ts). */
  signIn: SignInProvider;
  /** File storage (MinIO in development; a stand-in in tests). */
  storage: Storage;
  /** Email (Mailpit in development; kept in memory in tests). */
  email: EmailProvider;
  /** Razorpay (test keys in development; a stand-in in tests). Null: paying answers 503. */
  razorpay?: Razorpay | null;
  /** Lesson recordings. Default: the laptop provider over `storage` (src/providers/video). */
  video?: VideoProvider;
  /** Things that must answer before the API is ready (GET /readyz). */
  readinessChecks?: ReadinessCheck[];
};

/** A request id from the caller is kept only if it looks like one of ours. */
const REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

/**
 * Never log secrets or personal data (AGENTS.md rule 3; docs/13-backend-api.md §8).
 * Modules that log a body must not log phone numbers or codes either.
 */
const REDACT = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-csrf-token"]',
  'res.headers["set-cookie"]',
];

function loggerOptions(env: Env): FastifyServerOptions['logger'] {
  if (env.APP_ENV === 'test') return false;
  return {
    level: env.LOG_LEVEL,
    redact: { paths: REDACT, censor: '[hidden]' },
    transport: { target: 'pino-pretty', options: { translateTime: 'SYS:HH:MM:ss' } },
  };
}

/**
 * Builds the API: core plugins first, then health, then the feature modules
 * (apps/api/src/modules). Tests build it the same way and call it with inject().
 */
export async function buildApp({
  env,
  db,
  signIn,
  storage,
  email,
  razorpay = null,
  video = createLaptopVideo(storage),
  readinessChecks = [],
}: BuildAppOptions) {
  const app = Fastify({
    logger: loggerOptions(env),
    genReqId: (request) => {
      const incoming = request.headers['x-request-id'];
      return typeof incoming === 'string' && REQUEST_ID.test(incoming) ? incoming : randomUUID();
    },
    logController: new LogController({ requestIdLogLabel: 'traceId' }),
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  registerErrorHandling(app);

  app.addHook('onSend', async (request, reply) => {
    reply.header('x-request-id', request.id);
  });

  // The API answers JSON only, so the page-level content security policy is left
  // to the website; the other helmet headers stay on.
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, {
    origin: env.CORS_ORIGINS,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['content-type', 'authorization', 'x-csrf-token', 'x-request-id'],
    exposedHeaders: ['x-request-id'],
  });

  // OpenAPI from the Zod schemas. The /docs page is for development only until the
  // hosting is chosen (docs/decision-log.md D-12); in production it will be staff-only.
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'SUFFA API',
        version: '0.1.0',
        description: 'SUFFA Online Dars API (docs/13-backend-api.md)',
      },
      components: {
        securitySchemes: {
          firebaseIdToken: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'Firebase ID token',
            description:
              'Sign in with Firebase (the Auth emulator in development), then send the ID token.',
          },
          sessionCookie: {
            type: 'apiKey',
            in: 'cookie',
            name: 'suffa_session',
            description:
              'The website: POST /v1/auth/session sets it. Changes also need the x-csrf-token header.',
          },
        },
      },
    },
    transform: jsonSchemaTransform,
  });
  if (env.APP_ENV === 'development') {
    await app.register(swaggerUi, { routePrefix: '/docs' });
  }

  // Before sign-in, so a flood is refused before any token or database work.
  await app.register(rateLimitPlugin, { perMinute: env.RATE_LIMIT_PER_MINUTE });
  await app.register(dbPlugin, { db });
  await app.register(cookie);
  await app.register(authPlugin, { signIn, allowedOrigins: env.CORS_ORIGINS });
  await app.register(providersPlugin, { storage, email, razorpay, video });
  await app.register(eventsPlugin);
  await app.register(healthRoutes, { checks: readinessChecks });

  // Feature modules, one line each, under /v1 (see apps/api/src/modules/README.md).
  await app.register(auditModule);
  await app.register(authModule);
  await app.register(coursesModule);
  await app.register(enrolmentsModule);
  await app.register(mediaModule);
  await app.register(notificationsModule);
  await app.register(paymentsModule);
  await app.register(usersModule);

  return app;
}

export type App = Awaited<ReturnType<typeof buildApp>>;
