import { z } from 'zod';

// Building blocks shared by the contract files. Status: PROPOSED (see each file).

/**
 * Stable field error codes. A 400 problem lists them in `errors: [{ field, code }]`;
 * clients translate them and never show the raw code.
 */
export const FieldErrorCode = {
  required: 'required',
  tooLong: 'too_long',
  invalid: 'invalid',
  invalidPhone: 'invalid_phone',
  invalidEmail: 'invalid_email',
  /** The value belongs to someone else, e.g. a phone number already in use. */
  taken: 'taken',
  /** The course is for the other track (docs/02 section 2, women's track rules). */
  wrongTrack: 'wrong_track',
} as const;
export type FieldErrorCode = (typeof FieldErrorCode)[keyof typeof FieldErrorCode];

/** "required" when the value is missing, otherwise "invalid". */
export const requiredOrInvalid = (issue: { input?: unknown }) =>
  issue.input == null || issue.input === '' ? FieldErrorCode.required : FieldErrorCode.invalid;

/** A required text field: trimmed, not empty, at most `max` characters. */
export function requiredText(max: number) {
  return z
    .string({ error: requiredOrInvalid })
    .trim()
    .min(1, { error: FieldErrorCode.required })
    .max(max, { error: FieldErrorCode.tooLong });
}

/**
 * An optional text field: send the text or null. Trimmed, at most `max`
 * characters; an empty box ("" or spaces) becomes null.
 */
export function optionalText(max: number) {
  return z
    .string({ error: FieldErrorCode.invalid })
    .trim()
    .max(max, { error: FieldErrorCode.tooLong })
    .transform((value) => (value === '' ? null : value))
    .nullable();
}

/**
 * A phone number in E.164 form, e.g. +971501234567 (docs/02 section 4). The API
 * checks it further with libphonenumber; this is the shape every client must send.
 */
export const PhoneE164 = z
  .string({ error: requiredOrInvalid })
  .regex(/^\+[1-9]\d{7,14}$/, { error: FieldErrorCode.invalidPhone });

export const Email = z
  .string({ error: requiredOrInvalid })
  .trim()
  .max(254, { error: FieldErrorCode.tooLong })
  .pipe(z.email({ error: FieldErrorCode.invalidEmail }));

/** ISO 3166-1 alpha-2 country code, upper case, e.g. "IN", "AE". */
export const CountryCode = z
  .string({ error: requiredOrInvalid })
  .regex(/^[A-Z]{2}$/, { error: FieldErrorCode.invalid });

export const Gender = z.enum(['male', 'female'], { error: requiredOrInvalid });
export type Gender = z.infer<typeof Gender>;

/** Men's or women's track. It follows from gender, chosen at sign-up (docs/02 section 2). */
export const Track = z.enum(['men', 'women']);
export type Track = z.infer<typeof Track>;

export function trackOf(gender: Gender): Track {
  return gender === 'female' ? 'women' : 'men';
}

/** Money is always an integer number of paise (CLAUDE.md rule 4). */
export const AmountMinor = z.int().nonnegative();
export const Currency = z.literal('INR');
