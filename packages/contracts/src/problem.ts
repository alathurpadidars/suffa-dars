import { z } from 'zod';

/**
 * One invalid request field. `code` is stable and documented, so the web and the
 * app translate it instead of showing server text (docs/13-backend-api.md section 8).
 */
export const FieldError = z.object({
  /** Request field name, e.g. "mediaRef". Nested fields are joined with dots. */
  field: z.string(),
  /** Stable code, e.g. "required" or "invalid_video_ref". */
  code: z.string(),
});
export type FieldError = z.infer<typeof FieldError>;

/**
 * RFC 9457 problem details: the body of every SUFFA API error.
 * `errors` is our extension for validation failures (status 400).
 */
export const Problem = z.object({
  type: z.string().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  code: z.string(),
  traceId: z.string().optional(),
  errors: z.array(FieldError).optional(),
});
export type Problem = z.infer<typeof Problem>;

/** Code used when a request body fails its schema. */
export const VALIDATION_FAILED = 'VALIDATION_FAILED';

/**
 * Turns Zod issues into field errors. The schemas in this package use stable codes
 * as their error messages, so the message is the code.
 */
export function fieldErrorsFromIssues(issues: readonly z.core.$ZodIssue[]): FieldError[] {
  return issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    code: issue.message,
  }));
}
