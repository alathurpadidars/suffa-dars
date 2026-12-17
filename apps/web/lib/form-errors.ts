import { type FieldError, fieldErrorsFromIssues } from '@suffa/contracts/problem';
import type { z } from 'zod';

/** Error codes by field name, e.g. { phone: 'invalid_phone' }. The first error per field wins. */
export type FieldCodes = Partial<Record<string, string>>;

export function toFieldCodes(errors: readonly FieldError[]): FieldCodes {
  const codes: FieldCodes = {};
  for (const error of errors) codes[error.field] ??= error.code;
  return codes;
}

/**
 * Check a request with the same contract schema the API uses, so the form and the API
 * never disagree about what is valid.
 */
export function check<T>(
  schema: z.ZodType<T>,
  request: unknown,
): { ok: true; data: T } | { ok: false; errors: FieldCodes } {
  const parsed = schema.safeParse(request);
  return parsed.success
    ? { ok: true, data: parsed.data }
    : { ok: false, errors: toFieldCodes(fieldErrorsFromIssues(parsed.error.issues)) };
}
