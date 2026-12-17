import { z } from 'zod';
import { Gender, Track } from './common';

// ---------------------------------------------------------------------------
// The signed-in account: who the token belongs to and what they may do.
// Owner: users module (apps/api/src/modules/users). Status: IMPLEMENTED
// (phase 1 step 7).
//
// Sign-in is Firebase Authentication (docs/decision-log.md D-08). The client
// signs in with Firebase, then sends the ID token as `Authorization: Bearer`.
// The first request of a new Firebase user creates the account.
//
//   GET /v1/me/account   -> Account   (401 UNAUTHENTICATED when signed out or
//                                      the token is not valid; 409
//                                      ACCOUNT_CONFLICT when the phone number
//                                      or email belongs to another account)
//
// The student profile (`Me` in learner.ts: name, country, WhatsApp) comes in
// phase 2 with the sign-up form.
// ---------------------------------------------------------------------------

export const AccountStatus = z.enum(['active', 'suspended']);
export type AccountStatus = z.infer<typeof AccountStatus>;

export const Account = z.object({
  id: z.uuid(),
  displayName: z.string().nullable(),
  email: z.string().nullable(),
  /** E.164, e.g. +971501234567. */
  phone: z.string().nullable(),
  gender: Gender.nullable(),
  /** Follows from gender; null until the gender is known. */
  track: Track.nullable(),
  locale: z.enum(['ml', 'en', 'ar']),
  status: AccountStatus,
  /** False until the sign-up form is filled in (name and gender). Show it next. */
  profileComplete: z.boolean(),
  /**
   * The permission codes the account holds, e.g. "student.view". Clients use
   * them only to show or hide things: the API checks every action itself.
   * Empty while the account is suspended.
   */
  permissions: z.array(z.string()),
});
export type Account = z.infer<typeof Account>;

export const AccountProblemCode = {
  unauthenticated: 'UNAUTHENTICATED',
  accountConflict: 'ACCOUNT_CONFLICT',
} as const;
