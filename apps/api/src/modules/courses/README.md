# Module: courses

The public catalogue: what a student can join, what it teaches and what it costs. Words: [glossary](../../../../../docs/glossary.md). Decisions: [decision log](../../../../../docs/decision-log.md) D-02 (courses), D-04 (fees), D-05 (no live classes yet).

|                  |                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Owner**        | Lane 1 (Muhammed Navar) for the phase 1 set-up; then the lane given the learning API. TODO(lead): name the owner and the backup owner when lanes 2, 3 and 5 are assigned |
| **Tables**       | `courses`, `subjects`, `course_subjects`, `lessons`, `plans`, `batches` (`packages/db/src/schema/courses.ts`)                                                            |
| **Seed**         | `packages/db/src/seed/courses.ts` (courses, subjects, plans, batches) and the lesson lists in `docs/academics/data`                                                      |
| **Events sent**  | None yet (`events.ts`)                                                                                                                                                   |
| **Events used**  | None                                                                                                                                                                     |
| **Permissions**  | None: everything here is public. Editing courses and plans (phase 2) will use `curriculum.manage`                                                                        |
| **Feature flag** | None: it is read-only                                                                                                                                                    |

## Endpoints

| Method and path          | Answer                                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `GET /v1/courses`        | `ListCoursesResponse`: published courses in `sort_order`, each with its subjects, active plans and the start day of its next batch |
| `GET /v1/courses/{code}` | `Course`, or 404 `COURSE_NOT_FOUND` (also for a course that is not published)                                                      |

Both are public and cacheable for a minute (`Cache-Control: public, max-age=60`, `Vary: Accept-Language`). Titles are in the language of `Accept-Language` (`ml` or `en`, Malayalam by default), and in English where the Malayalam has not been written yet. The contracts are in [`packages/contracts/src/catalogue.ts`](../../../../../packages/contracts/src/catalogue.ts).

## Rules

- **Prices** come only from `plans`, in whole paise. The client never sends a price; checkout (phase 2) reads the plan by its id.
- **Other modules** read courses only through `getCourseFacts()` (in `index.ts`): any status, every plan (retired ones too, since an enrolment keeps its plan) and every batch.
- **Batches** in the seed are `admissions_open` for 1448, so students can enrol. Staff change the status in the super admin later; on an older dev database run `pnpm db:reset` to get it.
- **A price change** retires the old plan (`status = 'retired'`) and adds a new one, so every payment points at the price it was made for. Retired plans are never shown.
- **Subjects are shared:** Fiqh and Tasawwuf belong to both the Men's course and the Women's course, so their lessons are recorded and stored once. What is private to the women's track is its students, batches' chats and data, which this module never reads.
- **Lesson titles** come only from the academic team's documents (`AGENTS.md` rules 1 and 2). The lists in `docs/academics/data` were copied from their PDFs and must be checked by them before production.

## Still to come

- Phase 2: `GET /v1/courses/{code}/lessons` (signed in), the lesson schedule per batch, and editing courses, plans and batches in the super admin dashboard.
- TODO(academic): summaries of the four courses; the subjects of the Women's course year 2; the parts of Qasas al-Nabiyyin and its Arabic title.
- TODO(lead): Malayalam names of the Men's and Women's courses; the first class day after the moon sighting; tax on the fees (CA); the price in the Android app (D-03).
