# Module: users

Accounts, roles and permissions. Words: [glossary](../../../../../docs/glossary.md). Sign-in decision: [decision log](../../../../../docs/decision-log.md) D-08.

|                 |                                                                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Owner**       | Lane 1 (Muhammed Navar) for the phase 1 set-up; then lane 2, sign-in and payments. TODO(lead): name the backup owner when lanes are assigned |
| **Tables**      | `users`, `roles`, `permissions`, `role_permissions`, `user_roles` (`packages/db/src/schema/identity.ts`)                                     |
| **Events sent** | None yet. Phase 2: `user.profile_completed`                                                                                                  |
| **Permissions** | None to read your own account. Phase 2: `user.manage`, `role.assign` for staff                                                               |

The sign-in check itself is in `src/core/auth.ts` (lane 1), because every module needs it: it checks the Firebase token, creates the account on its first request, and loads the permissions into `request.user`.

## Endpoints

| Method and path      | Answer                                                                                                                                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /v1/me/account` | `Account` (`packages/contracts/src/account.ts`): the signed-in person, whether the sign-up form is still to fill in (`profileComplete`), and their permission codes. 401 when signed out; 409 `ACCOUNT_CONFLICT` when the token's phone number or email belongs to another account. Never cached |

## Rules

- An email from the token is kept only when Firebase has verified it, so nobody can claim someone else's address.
- A deleted account stays deleted: its Firebase user is treated as signed out and is not created again.
- A suspended account can still read its own account (to see that it is suspended) but has no permissions.
- The permission list is for showing or hiding things in the website and the app. The API checks every action itself with `can()`.

## Still to come (phase 2, lane 2)

The sign-up form (`PUT /v1/me/profile`: name, gender, country, WhatsApp, consents), the website's session cookie with a CSRF token, WhatsApp and email codes, staff management of users and roles, and checking for revoked tokens.
