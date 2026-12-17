# Glossary

## Product words (use these in code, contracts, the database and the UI)

One word per idea, taken from the final design ([decision log](decision-log.md) D-01). When older docs or code use another word, this table says which.

| Word (English UI) | Meaning | API / contracts | Database | Replaces |
|---|---|---|---|---|
| **Course** | What a student joins: a paid course (Men's course, 1 year; Women's course, 2 years) or a free course | `Course` | `courses` | "program", "track" (as a course) |
| **Free course** | A course open to everyone: Tahseen al-Qira'ah (video) and Qasas al-Nabiyyin (audiobook) | `Course` with `isFree` | `courses.is_free` | — |
| **Year** | One year of a paid course (the Women's course has two) | `yearNo` | `course_subjects.year_no` | `program_years` |
| **Subject** | One kitab taught as a series of lessons: Fiqh (*Kitab al-Mutafarrid*), Tasawwuf (*al-Arba'in al-Nawawiyya*). Shared: both paid courses teach Fiqh and Tasawwuf in year 1, from the same lessons | `Subject` | `subjects`, `course_subjects` | — |
| **Lesson** (ക്ലാസ് in the Malayalam UI); **Part** in an audiobook | One numbered unit with its recording and notes. The academic PDFs call it a module | `Lesson` | `lessons` | "module" (academic), "class" in the web code |
| **Package** | The subjects a student chooses in a paid course: Fiqh, Tasawwuf or both | `Package` | `enrolment_subjects` | — |
| **Plan** | How often the student pays: every 3 months, every 6 months or the full year | `Plan` | `plans` | "fee" |
| **Access** | Whether a student's paid lessons are open: active, payment due or ended. Lessons already paid for stay open | `AccessStatus` | `enrolments.access_until` | — |
| **Payment** | Money paid for a plan: through Razorpay (website) or Google Play (Android app), or recorded by staff when they enrol a student by hand. It is *pending* until the provider's verified server notification makes it *paid* | `Payment` with `provider` | `payments` | — |
| **Batch** | One intake of a course, for example Men 1448 | `Batch` | `batches` | — |
| **Lesson schedule** | When a lesson opens for one batch | `BatchLesson` | `batch_lessons` | "session" |
| **Live class** | A subject's live class inside the app. Not in the first phase (D-05) | `LiveClass` | `live_classes` | "session" |
| **Profile** | What the student tells us after the first sign-in: name, gender (which sets the track), country, state, district, place and WhatsApp number | `Profile` | `profiles` | — |
| **Consent** | The student's agreement to a policy (now only the privacy policy), with the policy's version (its effective date) and when they agreed | `Consent` | `consents` | — |
| **Track** | Men or women; follows from the student's gender and decides what they may see | `Track` | — | — |
| **Enrolment** | A student's place in a batch, with a package and a plan | `Enrolment` | `enrolments` | — |
| **Ustad / Ustada** | A teacher; each subject has the ustad who answers its chat | staff with the teacher role | — | — |
| **Doubt** | A student's question in a subject's chat, with the ustad's answers, shared with the students of the same batch and track (D-06) | `DoubtThread`, `DoubtMessage` | `doubt_threads`, `doubt_messages` | "question" |
| **Staff** | Anyone with permissions beyond a student's | — | — | — |
| **Super admin dashboard** | The staff part of the web app; each staff member sees only what their permissions allow | — | — | "admin console" |

The Malayalam and Arabic words are added by the language owner and the academic team.

## Dars and academic terms

| Term | Meaning |
|---|---|
| **Dars** (ദർസ്) | Traditional Kerala mosque-based study circle where students learn classical Islamic texts from an ustad |
| **Kitab** (കിതാബ്) | A classical text studied in the dars |
| **Ustad / Ustada** (ഉസ്താദ് / ഉസ്താദ) | Male / female teacher; plural **asatid** / **asatidha** |
| **Mudarris** | Head teacher of a dars |
| **Sanad / Ijazah** | Chain of transmission / licence to teach a text |
| **Fiqh** (فقه) | Islamic jurisprudence — here via *Kitab al-Mutafarrid* (كتاب المتفرد) |
| **Tasawwuf** (تصوف) | Spiritual purification and character — here via *al-Arba'in al-Nawawiyya* (الأربعون النووية) |
| **Tahseen al-Qira'ah** (تحسين القراءة) | Improving Quran recitation — here Al-Fatiha and short surahs 105–114 |
| **Masa'il al-Nisa** (مسائل النساء) | Rulings specific to women (women's year 2) |
| **Bab** (باب) | Chapter of a kitab (e.g. الطهارة, الصلاة) |
| **Module** (academic PDFs) | One lesson unit in the PDFs (28 teaching + 2 revision per subject). In SUFFA it is a **lesson** |
| **Special class** | One of 10 extra classes per year (🟡 meaning to confirm, C2) |
| **Muraja'a** (مراجعة) | Revision |
| **Hijri calendar** | Islamic lunar calendar; SUFFA's academic year runs 1 Ramadan → 20 Sha'ban |
| **Samastha** | Samastha Kerala Jam'iyyat al-Ulama, the scholarly body whose tradition the dars follows |
| **ADSA** | Alathurpadi Dars Students Association — runs SUFFA |
| **Mahallu** | Local Muslim parish/community around a mosque in Kerala |

## Project and technical terms

| Term | Meaning |
|---|---|
| **MVP** | Minimum viable product — the smallest useful launch version |
| **ADR** | Architecture Decision Record (`docs/decisions/`) |
| **Module (code)** | A vertical feature slice in the API (`apps/api/src/modules/<name>`) with an owner |
| **Feature flag** | Switch to turn a feature on/off without deploying |
| **OTP** | One-time password/code sent by WhatsApp, SMS or email |
| **Transactional email** | An email one person receives because of something they did or are enrolled in (a sign-in code, a receipt, a class reminder). The opposite is marketing email sent to a list |
| **Resend** | The service that sends our email in staging and production ([24](24-email.md)) |
| **Mailpit** | The test inbox on the dev server that catches every email sent in development |
| **SPF** | A DNS record listing the servers allowed to send email for a domain |
| **DKIM** | A signature on each email, checked with a public key in the domain's DNS, proving the email is from the domain and was not changed |
| **DMARC** | A DNS record telling mail providers what to do with email that fails SPF and DKIM, and where to send reports |
| **Bounce** | An email the receiving server refused, usually because the address does not exist |
| **DLT** | India's TRAI registration system required for commercial SMS (sender ID + templates). Not needed by us while Firebase sends the SMS codes |
| **D-U-N-S** | Business identifier needed for organisation accounts on Google Play/Apple |
| **VOD** | Video on demand (recorded lessons) |
| **HLS** | HTTP Live Streaming — adaptive video format used by Cloudflare Stream |
| **Egress** | LiveKit's recording/export of a live room |
| **Dev server** | The one computer that runs the development database, file storage and test inbox, reached over Tailscale as `ramshad-pc` (older docs say `suffa-dev`) |
| **Tailscale / tailnet** | Private network app that connects the developers' machines and the dev server; the tailnet is our private network |
| **MagicDNS** | Tailscale feature that lets machines be reached by name (`suffa-dev`) instead of an IP address |
| **Tailscale Serve / Funnel** | Serve shares a local port inside the tailnet; Funnel makes it reachable from the public internet (used only to test webhooks) |
| **MinIO** | S3-compatible file storage that runs on the dev server; production uses Amazon S3 |
| **Cloudflare Stream** | The service that stores, encodes and delivers recorded lessons |
| **Signed URL / playback token** | A short-lived link the API creates so only an enrolled student can play a video |
| **Firebase Authentication** | Google's sign-in service, used for every sign-in method (D-08). The API checks its tokens; roles and permissions stay in our database |
| **ID token** | Short-lived signed proof from Firebase of who the user is; the Android app sends it with every request, and the website swaps it once for a session cookie |
| **Session cookie** | On the website, a Firebase-signed cookie the browser's scripts cannot read (`httpOnly`), used with a CSRF token |
| **CSRF token** | A second value the website sends in a header with every change, so another site cannot act as the signed-in user |
| **Lane** | One of the five areas of work, each with one owner who owns its folders ([`AGENTS.md`](../AGENTS.md#team-and-lanes)). Replaces the four **seats** of [22](22-modular-development-guide.md) |
| **Contract** | The Zod schema of an API request/response in `packages/contracts`; agreed before code is written |
| **Redis** | In-memory data store often used for caches and queues; deliberately not used at launch ([ADR 0013](decisions/0013-no-redis-at-launch.md)) |
| **Webhook** | A message a service (Razorpay, Cloudflare Stream, LiveKit, WhatsApp) sends to our API when something happens |
| **Idempotent** | Safe to process twice without double effects (important for payments) |
| **PITR** | Point-in-time restore of the database |
| **PWA** | Progressive Web App — website installable like an app |
| **RTL** | Right-to-left text direction (Arabic) |
| **DPDP Act** | India's Digital Personal Data Protection Act, 2023 |
| **Paise / `amount_minor`** | Money stored as integer smallest units (₹1 = 100 paise) |
