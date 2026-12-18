# API feature modules

One folder per feature area, each owned by one lane (`AGENTS.md`, "Team and lanes").

| Module                                     | What                                                                                     | Endpoints                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [`audit`](audit/README.md)                 | Staff read the audit log (lines are written with `recordAudit()` in `src/core/audit.ts`) | `GET /v1/admin/audit`                                                                                     |
| [`auth`](auth/README.md)                   | The website's session cookie, CSRF token and sign-out                                    | `POST /v1/auth/session`, `GET /v1/auth/session`, `POST /v1/auth/sign-out`                                 |
| [`courses`](courses/README.md)             | The public catalogue: courses, subjects, plans and batches                               | `GET /v1/courses`, `GET /v1/courses/{code}`                                                               |
| [`enrolments`](enrolments/README.md)       | A student's place in a batch, with a package and a plan                                  | `POST` and `GET /v1/me/enrolments`, `GET /v1/admin/enrolments`                                            |
| [`media`](media/README.md)                 | Lesson recordings (video and audio); ready only when the video provider has the file     | `GET /v1/admin/subjects/{id}/lessons`, `POST /v1/admin/lessons/{id}/recordings`                           |
| [`notifications`](notifications/README.md) | The receipt and welcome emails, sent once each from payment and enrolment events         | None (listens to events)                                                                                  |
| [`payments`](payments/README.md)           | Paying for an enrolment with Razorpay; only its webhook confirms a payment               | `POST /v1/me/enrolments/{id}/payments`, `GET /v1/me/payments`, Razorpay webhook, `GET /v1/admin/payments` |
| [`users`](users/README.md)                 | Accounts, roles and permissions; sign-up details and consents                            | `GET /v1/me/account`, `GET` and `PUT /v1/me/profile`, `POST /v1/me/consents`, `GET /v1/admin/users`       |

Permission checks and the women's-track rule are in `src/core/` (`permissions.ts`, `track.ts`), not in a module, so every module uses the same ones.

A module folder holds `README.md` (owner, backup owner, tables, events, permissions), `index.ts`, `routes.ts`, `service.ts`, `repository.ts`, `schemas.ts`, `events.ts` and its tests. The rules:

- A module queries **only its own tables** and uses other modules through their exported service functions or events.
- Routes live under `/v1`, use the Zod schemas from `packages/contracts`, and stay thin.
- Every action checks a permission with `can()` in the service, and every repository applies the gender-track filter.

Start a module with the `new-module` skill and add endpoints with `api-endpoint` (both in `.agents/skills/`). Register it in `src/app.ts` with one line.
