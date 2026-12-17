import {
  type FieldError,
  fieldErrorsFromIssues,
  VALIDATION_FAILED,
} from '@suffa/contracts/problem';
import type { z } from 'zod';
import { ApiError } from '../api-error';

/** Parse a request body the way the API does: 400 VALIDATION_FAILED with field errors. */
export function parseRequest<T>(schema: z.ZodType<T>, request: unknown): T {
  const parsed = schema.safeParse(request);
  if (!parsed.success) {
    throw new ApiError({
      title: 'The request is not valid',
      status: 400,
      code: VALIDATION_FAILED,
      errors: fieldErrorsFromIssues(parsed.error.issues),
    });
  }
  return parsed.data;
}

export function problem(status: number, code: string, errors?: FieldError[]): ApiError {
  return new ApiError({ title: code, status, code, errors });
}
