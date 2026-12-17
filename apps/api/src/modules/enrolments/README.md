# Module: enrolments

A student's place in a batch of a paid course, with the subjects they chose (the package) and how often they pay (the plan). Words: [glossary](../../../../../docs/glossary.md). Decisions: [decision log](../../../../../docs/decision-log.md) D-02 (courses and packages), D-04 (fees), D-20 (when paid months start). Contract: `Enrolment` in [`packages/contracts/src/admissions.ts`](../../../../../packages/contracts/src/admissions.ts).

|                 |                                                                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Owner**       | Lane 2, sign-in and payments (Muhammed Navar). TODO(lead): name the backup owner                                                                   |
| **Tables**      | `enrolments`, `enrolment_subjects` (`packages/db/src/schema/enrolments.ts`)                                                                        |
| **Uses**        | `getEnrolmentReadiness()`, `getPeople()` from users; `getCourseFacts()` from courses                                                               |
| **Used by**     | payments: `getEnrolmentToPay()`, `applyConfirmedPayment()` (only after Razorpay's verified webhook)                                                |
| **Events sent** | `enrolment.activated` after an enrolment by hand (a paid place is told by `payment.confirmed`)                                                     |
| **Permissions** | None for a student's own enrolments. Staff: `enrolment.manage` (enrol by hand), `student.view` (the list), `women_track.view` (women's-track rows) |

## Endpoints

| Method and path             | Answer                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /v1/me/enrolments`    | `CreateEnrolmentRequest` (course, subjects, plan) → `Enrolment` waiting for payment, 201. Choosing again before paying changes the same enrolment, 200. 409 `PROFILE_REQUIRED`, `CONSENT_REQUIRED`, `FREE_COURSE`, `ADMISSIONS_CLOSED`, `ALREADY_ENROLLED`; 400 `WRONG_TRACK`, or `VALIDATION_FAILED` for a course, plan or subject that is not on offer                |
| `GET /v1/me/enrolments`     | `ListEnrolmentsResponse`: my enrolments, newest first, with course titles in the language of `Accept-Language`                                                                                                                                                                                                                                                          |
| `POST /v1/admin/enrolments` | Staff, with `enrolment.manage`: `EnrolByHandRequest` (student, course, subjects, plan, `manual` or `scholarship`, and a reason) → an active `Enrolment`, 201; or the student's pending enrolment, activated, 200. 404 for an unknown student or a women's-track student without `women_track.view`; 409 `PROFILE_REQUIRED`, `ALREADY_ENROLLED`                          |
| `GET /v1/admin/enrolments`  | Staff with `student.view` (for the course, when `courseId` is given): `StaffEnrolmentPage` (`packages/contracts/src/staff.ts`), newest first, each with its student. `ListStaffEnrolmentsQuery`: `status`, `courseId`, `userId`, `limit`, `cursor`. Women's-track enrolments only with `women_track.view`; showing them writes `enrolment.list_viewed` to the audit log |

All are `no-store`.

## Rules

- **Paid courses only.** Free courses (Tahseen, Qasas) need no enrolment: they open for everyone signed in (409 `FREE_COURSE`).
- **Before enrolling,** the student has saved the sign-up form (which sets the track) and agreed to the current privacy policy.
- **Track:** the course's audience must be the student's track (men or women). The enrolment keeps the track, so staff lists can apply the women's-track filter without reading another module's tables.
- **The price** comes from the plan in the database, never from the client. A retired plan can't be chosen.
- **The batch** is the course's batch that is taking admissions (`status = 'admissions_open'`). None: 409 `ADMISSIONS_CLOSED`.
- **One place per course:** a second request while the first waits for payment changes its subjects and plan; once it is active, 409 `ALREADY_ENROLLED`. A unique index keeps this true even for two requests at once.
- **Access** (`access`, `accessUntil`): `accessUntil` is set only when the first payment is confirmed (#31) or staff enrol the student by hand (#32). The months count from the batch's first class day, or from the payment for a student who pays after classes start, and a renewal continues from the end of the paid months (`accessUntilAfterPayment()` in `access.ts`, D-20).
- **Enrol by hand** (#32) is for students who paid ADSA directly (bank transfer, UPI) or are given a free place, when Razorpay is not an option (project plan, "If something is late"). It needs `enrolment.manage` for the course (finance and admin roles), follows the women's-track rule (404, not 403), and writes `enrolment.created_by_hand` with the reason to the audit log in the same transaction. The student must have filled in the sign-up form; the privacy policy is not asked for again. Staff may also enrol into a batch that is already running (late joiners). The paid months count as for a payment made at that moment (D-20).
