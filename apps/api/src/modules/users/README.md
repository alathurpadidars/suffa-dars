# Module: users

Accounts, roles and permissions, and the student's sign-up details and consents. Words: [glossary](../../../../../docs/glossary.md). Sign-in decision: [decision log](../../../../../docs/decision-log.md) D-08.

|                 |                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Owner**       | Lane 1 (Muhammed Navar) for the phase 1 set-up; then lane 2, sign-in and payments. TODO(lead): name the backup owner when lanes are assigned     |
| **Tables**      | `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `consents` (`packages/db/src/schema/identity.ts`)                             |
| **Used by**     | enrolments (`getEnrolmentReadiness()`), audit (`getPeople()`)                                                                                    |
| **Events sent** | None yet. Phase 2: `user.profile_completed`                                                                                                      |
| **Permissions** | None to read your own account. Staff lists: `student.view`, and `women_track.view` for women's-track people. Later: `user.manage`, `role.assign` |

The sign-in check itself is in `src/core/auth.ts` (lane 1), because every module needs it: it checks the Firebase token, creates the account on its first request, and loads the permissions into `request.user`.

## Endpoints

| Method and path                | Answer                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /v1/me/account`           | `Account` (`packages/contracts/src/account.ts`): the signed-in person, whether the sign-up form is still to fill in (`profileComplete`), and their permission codes. 401 when signed out; 409 `ACCOUNT_CONFLICT` when the token's phone number or email belongs to another account. Never cached                                                              |
| `GET /v1/me/profile`           | `Profile` (`packages/contracts/src/admissions.ts`): the sign-up details and the latest consent to each policy. 404 `PROFILE_NOT_FOUND` until the form is saved                                                                                                                                                                                                |
| `PUT /v1/me/profile`           | Saves the sign-up form (`SaveProfileRequest`): full name, gender, country, state, district, place, WhatsApp. The gender sets the track and is locked once saved: another gender answers 409 `GENDER_LOCKED`. 403 for a suspended account                                                                                                                      |
| `POST /v1/me/consents`         | Agrees to a policy version (`RecordConsentRequest`). 201 the first time, 200 when it was already given. A version we never published answers 400 with `version: invalid`                                                                                                                                                                                      |
| `GET /v1/admin/users`          | Staff with `student.view`: `UserPage` (`packages/contracts/src/staff.ts`), newest first. `ListUsersQuery`: `q` (part of a name, email or phone number, 2 or more characters), `track`, `limit`, `cursor`. People on the women's track, or with no track yet, appear only with `women_track.view`, and showing them writes `user.list_viewed` to the audit log |
| `GET /v1/admin/users/{userId}` | Staff with `student.view`: `UserDetail` (the summary, where they live, consents, role codes). 404 for an unknown person or one hidden by the women's-track rule; reading a women's-track person writes `user.viewed`                                                                                                                                          |

## Rules

- An email from the token is kept only when Firebase has verified it, so nobody can claim someone else's address.
- A deleted account stays deleted: its Firebase user is treated as signed out and is not created again.
- A suspended account can still read its own account (to see that it is suspended) but has no permissions.
- The permission list is for showing or hiding things in the website and the app. The API checks every action itself with `can()`.
- **The sign-up form** is done (`profileComplete: true`) once the full name, gender and country are saved. The full name is kept as the account's `displayName`.
- **The gender is locked** once saved, because it decides the track and so what the student can join and who can see their data. Only staff correct it (with `user.manage`, later).
- **Consents** are kept as proof: the policy, its version (the "Effective date" printed on it), when, and the internet address. The versions we published are in `policies.ts`. TODO(lead): the privacy policy's real effective date (#20); `2026-12-21` stands in for it.
- Profile and consents are the person's own: the user id comes from the sign-in, never from the request. All `/v1/me/*` answers are `no-store`.

## Still to come (phase 2, lane 2)

WhatsApp codes, and staff management of users and roles. The website's session cookie is in the [auth module](../auth/README.md).
