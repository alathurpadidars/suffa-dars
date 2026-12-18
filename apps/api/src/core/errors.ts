import { type FieldError, type Problem, VALIDATION_FAILED } from '@suffa/contracts/problem';
import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';

/**
 * Every API error is RFC 9457 problem+json with a stable `code`, so the website and
 * the app translate it instead of showing server text (docs/13-backend-api.md §8).
 */
export const PROBLEM_CONTENT_TYPE = 'application/problem+json; charset=utf-8';

/** Stable codes used by the core. Modules add their own, e.g. ENROLMENT_GENDER_MISMATCH. */
export const CoreCode = {
  validationFailed: VALIDATION_FAILED,
  notFound: 'NOT_FOUND',
  unauthenticated: 'UNAUTHENTICATED',
  forbidden: 'FORBIDDEN',
  rateLimited: 'RATE_LIMITED',
  internal: 'INTERNAL_ERROR',
} as const;

type ProblemInit = {
  status: number;
  code: string;
  title: string;
  detail?: string;
  errors?: FieldError[];
};

/**
 * Throw this from a service or route to answer with a problem. Never build error
 * JSON by hand. Example:
 *   throw new ApiProblem({ status: 409, code: 'ENROLMENT_EXISTS', title: 'Already enrolled' });
 */
export class ApiProblem extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly detail: string | undefined;
  readonly errors: FieldError[] | undefined;

  constructor(init: ProblemInit) {
    super(init.detail ?? init.title);
    this.name = 'ApiProblem';
    this.status = init.status;
    this.code = init.code;
    this.title = init.title;
    this.detail = init.detail;
    this.errors = init.errors;
  }

  static notFound(detail?: string) {
    return new ApiProblem({ status: 404, code: CoreCode.notFound, title: 'Not found', detail });
  }

  static unauthenticated(detail?: string) {
    return new ApiProblem({
      status: 401,
      code: CoreCode.unauthenticated,
      title: 'Sign in needed',
      detail,
    });
  }

  static forbidden(detail?: string) {
    return new ApiProblem({ status: 403, code: CoreCode.forbidden, title: 'Not allowed', detail });
  }
}

/** A stable code is lower snake case (the contracts use it as the Zod message). */
const STABLE_FIELD_CODE = /^[a-z][a-z0-9_]*$/;

function sendProblem(request: FastifyRequest, reply: FastifyReply, init: ProblemInit) {
  const body: Problem = {
    title: init.title,
    status: init.status,
    code: init.code,
    traceId: request.id,
    ...(init.detail === undefined ? {} : { detail: init.detail }),
    ...(init.errors === undefined ? {} : { errors: init.errors }),
  };
  return reply.status(init.status).type(PROBLEM_CONTENT_TYPE).send(body);
}

/** Turns every error into problem+json. Internal details never reach the client. */
export function registerErrorHandling(app: FastifyInstance) {
  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof ApiProblem) {
      return sendProblem(request, reply, error);
    }

    if (hasZodFastifySchemaValidationErrors(error)) {
      const where = error.validationContext ?? 'body';
      const errors: FieldError[] = error.validation.map((issue) => {
        const field = issue.instancePath.split('/').filter(Boolean).join('.');
        const message = issue.message ?? '';
        return {
          field: field || where,
          code: STABLE_FIELD_CODE.test(message) ? message : 'invalid',
        };
      });
      return sendProblem(request, reply, {
        status: 400,
        code: CoreCode.validationFailed,
        title: 'Some fields are not valid',
        errors,
      });
    }

    // Errors Fastify itself raises for a bad request (malformed JSON, body too large …).
    const status = error.statusCode ?? 500;
    if (status >= 400 && status < 500) {
      return sendProblem(request, reply, {
        status,
        code: error.code ?? `HTTP_${status}`,
        title: 'Bad request',
      });
    }

    request.log.error({ err: error }, 'Unhandled error');
    return sendProblem(request, reply, {
      status: 500,
      code: CoreCode.internal,
      title: 'Something went wrong',
    });
  });

  app.setNotFoundHandler((request, reply) =>
    sendProblem(request, reply, { status: 404, code: CoreCode.notFound, title: 'Not found' }),
  );
}

/** Whether a database error is PostgreSQL's unique_violation (on the error or a cause inside it). */
export function isUniqueViolation(err: unknown): boolean {
  let current: unknown = err;
  for (let depth = 0; depth < 5 && typeof current === 'object' && current !== null; depth++) {
    if ((current as { code?: unknown }).code === '23505') return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}
