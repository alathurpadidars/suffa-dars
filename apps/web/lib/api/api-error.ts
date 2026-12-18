import type { FieldError, Problem } from '@suffa/contracts/problem';

/** The request never reached the API (offline, DNS, CORS). */
export const NETWORK_ERROR = 'NETWORK_ERROR';
/** The API did not answer in time (the client's `timeoutMs`, lib/api/http.ts). */
export const TIMEOUT_ERROR = 'TIMEOUT';
/** The API answered with a body that does not match the contract. */
export const UNEXPECTED_RESPONSE = 'UNEXPECTED_RESPONSE';
/** Anything else: a bug in the web app. */
export const UNEXPECTED_ERROR = 'UNEXPECTED_ERROR';

/** An error from the SUFFA API, or from the mock that stands in for it. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldError[];

  constructor(problem: Problem) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiError';
    this.status = problem.status;
    this.code = problem.code;
    this.fieldErrors = problem.errors ?? [];
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  return new ApiError({ title: 'Unexpected error', status: 0, code: UNEXPECTED_ERROR });
}
