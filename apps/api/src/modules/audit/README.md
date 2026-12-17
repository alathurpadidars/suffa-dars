# Module: audit

Staff read the audit log: who did what, and every read of women's-track personal data (docs/02-users-and-roles.md §2). Contract: `AuditEntry`, `ListAuditQuery`, `AuditPage` in [`packages/contracts/src/staff.ts`](../../../../../packages/contracts/src/staff.ts).

|                 |                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| **Owner**       | Lane 2, sign-in and payments (Muhammed Navar). TODO(lead): name the backup owner                        |
| **Tables**      | `audit_logs` (`packages/db/src/schema/audit.ts`)                                                        |
| **Uses**        | `getPeople()` from users (the names of the staff who acted)                                             |
| **Events sent** | None. Modules write lines with `recordAudit()` (`src/core/audit.ts`) inside their own transaction       |
| **Permissions** | `audit.view` (committee, admin, super admin); `women_track.view` for lines about women's-track students |

## Endpoints

| Method and path       | Answer                                                                                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /v1/admin/audit` | `AuditPage`, newest first. `ListAuditQuery`: `limit` (1-100, default 25), `cursor` (the `nextCursor` of the page before), and filters `action`, `entityType` with `entityId`, `actorUserId`. `no-store` |

## Rules

- **Women's track:** every line about a student carries the student's `track`. Staff without `women_track.view` never see the women's-track lines; lines about no student (`track` null) are shown to everyone with `audit.view`. Pass `track` to `recordAudit()` whenever the line is about a student.
- **Paging** is by id (UUID v7 ids are made in time order), so a page never repeats or skips a line (`src/core/paging.ts`).
- **Never shown:** the internet address (`ip`) stays in the table, for an investigation by the super admin in the database.
- Lines are never changed or deleted.
