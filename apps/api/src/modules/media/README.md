# Module: media

Lesson recordings (video and audio), their PDF notes, and when staff publish a lesson to students. Words: [glossary](../../../../../docs/glossary.md). How video works: [docs/05-video-platform.md](../../../../../docs/05-video-platform.md), ADR 0011. Contract: [`packages/contracts/src/learning.ts`](../../../../../packages/contracts/src/learning.ts) (#90).

|                 |                                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| **Owner**       | Lane 3, learning API (Muhammed Navar). TODO(lead): name the backup owner                              |
| **Tables**      | `recordings`, `lesson_media` (`packages/db/src/schema/media.ts`)                                      |
| **Uses**        | `getSubjectLessons()`, `getLesson()` from courses; `app.video` (`src/providers/video`)                |
| **Used by**     | learning (#92) will play the newest ready recording of a published lesson                             |
| **Events sent** | `recording.ready` when a recording has really arrived at the video provider                           |
| **Permissions** | `media.upload` for the subject (scope `subjectId`); `media.publish` later for publishing (#91 part 2) |

## Endpoints

| Method and path                                | Answer                                                                                                                                                                                                                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /v1/admin/subjects/{subjectId}/lessons`   | `AdminLessonList`: the subject's lessons in order, each with its newest video and audio recording, `hasNotes` and `publishedAt`. 404 for an unknown subject                                                                                                                   |
| `POST /v1/admin/lessons/{lessonId}/recordings` | `StartRecordingRequest` (format, size, rough length) → `RecordingUpload`, 201: the new recording ("uploading") and where the browser sends the file, once. 404 `LESSON_NOT_FOUND`; 400 when the file is bigger than the provider takes. Audit line `recording.upload_started` |

All are `no-store`.

## Rules

- **"Ready" never comes from the browser** (hard rule 5). With Cloudflare Stream it will come from Stream's signed webhook. On laptops (`laptop` provider, MinIO on the dev server) nothing can call us, so the API asks storage itself whenever staff open the lesson list: the file is there, so the recording is ready (docs/05 §5, "poll").
- An upload not there two hours after it started is marked `failed` (its link lived one hour). Staff simply upload again.
- A lesson can have several recordings over time; the newest one of each format counts.
- **Laptops:** files up to 500 MB, MP4 video or M4A audio. Cloudflare Stream takes up to 5 GB (`RECORDING_MAX_BYTES`) once the development Stream account exists (TODO(lead), #20).
- Lessons and subjects are shared by the men's and women's courses, so this module reads no student data and needs no track filter.

## Still to build (#91 part 2)

Notes upload (PDF), publishing a lesson (`media.publish`), and the Cloudflare Stream provider with its webhook.
