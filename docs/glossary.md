# Glossary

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
| **Module** | One lesson unit in SUFFA (28 teaching + 2 revision per subject) |
| **Special class** | One of 10 extra classes per year (🟡 meaning to confirm, C2) |
| **Muraja'a** (مراجعة) | Revision |
| **Hijri calendar** | Islamic lunar calendar; SUFFA's academic year runs 1 Ramadan → 20 Sha'ban |
| **Samastha** | Samastha Kerala Jam'iyyat al-Ulama, the scholarly body whose tradition the dars follows |
| **ADSA** | Alathurpadi Dars Students Association — runs SUFFA |
| **Mahallu** | Local Muslim parish/community around a mosque in Kerala |

## Project and technical terms

| Term | Meaning |
|---|---|
| **Track / Program** | A course path, e.g. Men 1-year, Women 2-year |
| **Batch** | One intake of a track starting on a date, e.g. `1448-MEN` |
| **Session** | One scheduled class of a module for a batch (recorded release or live) |
| **Enrolment** | A student's membership in a batch |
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
| **Dev server** | The one computer at the dars that runs the development database and file storage (`suffa-dev`) |
| **Tailscale / tailnet** | Private network app that connects the developers' machines and the dev server; the tailnet is our private network |
| **MagicDNS** | Tailscale feature that lets machines be reached by name (`suffa-dev`) instead of an IP address |
| **Tailscale Serve / Funnel** | Serve shares a local port inside the tailnet; Funnel makes it reachable from the public internet (used only to test webhooks) |
| **MinIO** | S3-compatible file storage that runs on the dev server; production uses Amazon S3 |
| **Cloudflare Stream** | The service that stores, encodes and delivers recorded lessons |
| **Signed URL / playback token** | A short-lived link the API creates so only an enrolled student can play a video |
| **Firebase Authentication** | Google service that sends and checks SMS codes; it proves a phone number, our API then creates the session |
| **ID token** | Signed proof from Firebase that a phone number was verified; the API checks it before signing the user in |
| **Seat** | One of the four developer positions (A Platform, B Learning, C Admissions and money, D Android); a seat owns modules ([22](22-modular-development-guide.md)) |
| **Contract** | The Zod schema of an API request/response in `packages/contracts`; agreed before code is written |
| **Redis** | In-memory data store often used for caches and queues; deliberately not used at launch ([ADR 0013](decisions/0013-no-redis-at-launch.md)) |
| **Webhook** | A message a service (Razorpay, Cloudflare Stream, LiveKit, WhatsApp) sends to our API when something happens |
| **Idempotent** | Safe to process twice without double effects (important for payments) |
| **PITR** | Point-in-time restore of the database |
| **PWA** | Progressive Web App — website installable like an app |
| **RTL** | Right-to-left text direction (Arabic) |
| **DPDP Act** | India's Digital Personal Data Protection Act, 2023 |
| **Paise / `amount_minor`** | Money stored as integer smallest units (₹1 = 100 paise) |
