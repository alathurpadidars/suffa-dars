# 05 · Video Platform

> ✅ **Decided** (11 Dec 2026): **everything runs inside the SUFFA web app and mobile app. Students never need Zoom, Meet, YouTube or any other outside tool** ([ADR 0006](decisions/0006-video-in-platform.md)). Features that cannot be built in time are built later rather than replaced by outside tools.
>
> - **Recorded lessons:** **[Cloudflare Stream](https://developers.cloudflare.com/stream/)** as the video backend, played in **our own player** inside web and app ([ADR 0011](decisions/0011-cloudflare-stream.md), which replaced the earlier Bunny Stream choice). Masters archived in our own storage (MinIO in development, **S3** in production).
> - **Live classes (later phase):** **[LiveKit](https://livekit.io)** (open source, with a managed cloud) embedded in web (React SDK) and app (Flutter SDK). The teacher goes live from the teacher portal; students watch, chat and raise a hand inside SUFFA. Recordings flow automatically into the recorded-lesson library.
> - **Timing:** recorded lessons only at launch (1 Ramadan 1448). **No live classes in phase 1** (decision log D-05), even though the V12 design shows them; they come in a later phase. `TODO(lead)`: the date for live classes.

## 1. What we need

| Need | Why | Weight |
|---|---|---|
| **Everything inside SUFFA web + app** | Project rule (decided) | ★★★ |
| Reliable delivery to **India + Gulf** | Most students are there | ★★★ |
| Adaptive streaming (HLS), low bitrates, audio-only | Mobile data, weak networks, older learners | ★★★ |
| Works in **Next.js/React and Flutter** | Both clients | ★★★ |
| Simple API, good docs | Student developers, frequent handover | ★★★ |
| Playback only for enrolled students | Paid courses | ★★☆ |
| Live with chat/Q&A, raise hand, automatic recording | Live classes and doubt sessions | ★★☆ |
| Strong DRM | Stop screen recording | ★☆☆ (🟡 D6) |

## 2. Recorded lessons: Cloudflare Stream

Prices checked on 11 Dec 2026 from [Cloudflare's pricing page](https://developers.cloudflare.com/stream/pricing); verify before buying storage.

| What | How Cloudflare Stream does it |
|---|---|
| **Price** | **$5 per 1,000 minutes stored** per month (prepaid capacity) + **$1 per 1,000 minutes delivered**. Upload, encoding and bandwidth are included |
| **Same price everywhere** | India, the Gulf and the rest of the world cost the same per minute |
| **Access control** | `requireSignedURLs` per video; our API signs a short-lived token (up to 24 h) with our own signing key; `allowedOrigins` limits which websites can play it |
| **Upload** | Direct from the admin's browser to Cloudflare with a one-time URL from our API; resumable (TUS) for files over 200 MB; maximum 30 GB per file |
| **Playback** | HLS and DASH manifests that play in any standard player: our web player (Vidstack or hls.js) and Flutter `video_player` / `media_kit` |
| **Status** | Webhook when a video is ready or failed; the status can also be read from the API |
| **Audio-only and downloads** | Optional MP4 and audio downloads per video, protected by the same token (`downloadable: true`) |
| **Not included** | DRM. Protection is signed URLs, allowed origins and the student's name shown over the player |

### Options that were compared

| Option | Pricing model | Verdict |
|---|---|---|
| **Cloudflare Stream** | Per minute stored and delivered | ✅ **Chosen** by the project lead: simple, one price, account already set up |
| Bunny Stream | Per GB stored and delivered; cheapest; optional DRM at $99/month | ❌ Not chosen (history): the first proposal, about 4 to 5 times cheaper for us, replaced by Cloudflare Stream in ADR 0011 |
| Mux | Per-minute encoding, storage and delivery | 🟠 Costlier for a non-profit |
| VdoCipher (Indian) | Plan-based, strong DRM and dynamic watermark | 🟠 Only if piracy becomes a real problem |
| AWS (S3 + MediaConvert + CloudFront) | Many line items | ❌ Too much DevOps for a volunteer student team |
| YouTube / Vimeo embeds | Free or plan-based | ❌ Not allowed by the in-platform rule |

### Cost estimate (recorded)

> 🟡 **Assumptions:** 100 classes × 25 min per student per year; 70% of lessons actually watched; ≈ 85 hours (5,100 minutes) of lessons stored by the end of year 1, so 6,000 minutes of capacity.

| Students | Minutes watched / year | Delivery ($1 per 1,000 min) | Storage (6,000 min × $5 × 12) | **Cloudflare Stream / year** | Bunny (not chosen), for comparison only |
|---|---|---|---|---|---|
| 300 | 525,000 | $525 | $360 | ≈ **$885** (≈ ₹74,000) | ≈ $170 |
| 1,000 | 1.75 M | $1,750 | $360 | ≈ **$2,110** (≈ ₹1.76 lakh) | ≈ $560 |
| 3,000 | 5.25 M | $5,250 | $360 | ≈ **$5,610** (≈ ₹4.7 lakh) | ≈ $1,700 |

Three things follow from per-minute billing:

1. **Audio-only mode saves the student's data, not our bill.** A minute of audio costs us the same as a minute of video. Offer it for weak networks, not for cost.
2. **Do not preload.** Cloudflare bills every segment the player requests, including buffering before the student presses play. Players start loading only on play, and the lesson list never auto-plays previews.
3. **Storage is prepaid.** If capacity runs out, uploads stop. The media editor checks the remaining minutes monthly ([21](21-operations-and-support.md)).

The development account needs its own small storage purchase: 1,000 minutes ($5 a month).

## 3. Live classes: options compared

| Option | How it works | Teacher goes live from | Student experience | Recording | Fit |
|---|---|---|---|---|---|
| **LiveKit** (Cloud, open source) | WebRTC rooms; React + **Flutter** SDKs and UI components | **Teacher portal in the browser** (camera + mic), or app | Watch inside SUFFA; chat via data channel; **raise hand → teacher can let a student speak** (audio only) | Egress → MP4 in **our storage** → auto-import to Cloudflare Stream | ✅ **Chosen** |
| Cloudflare Stream Live | RTMP/SRT ingest → HLS to viewers (WebRTC also offered) | OBS or an encoder app (browser WebRTC broadcasts **cannot be recorded**) | Watch-only; chat must be built separately | Auto-recorded (RTMP/SRT only) | 🟠 Same vendor as recorded video; fits one-way broadcasts. Decide before live classes start (R6) |
| 100ms, Agora, Daily, Vonage | Hosted WebRTC SDKs | Browser/app | Similar to LiveKit | Yes | 🟠 Comparable; less open (no self-host path) |
| Jitsi (self-hosted) | Open-source meetings | Browser | Meeting-style UI, harder to embed in Flutter cleanly | Extra server (Jibri) | ❌ DevOps heavy |
| Zoom / Meet / YouTube Live | External apps or links | — | Leaves SUFFA | — | ❌ Not allowed by the in-platform rule |

**Why LiveKit:** it gives us **both** a Flutter and a React SDK, **browser-based teacher broadcasting with recording**, interactive features (hand raise, letting a student speak) and a path to **self-hosting** later if costs grow. Students' cameras are never enabled; on the women's track students are always audio-only or listen-only (Q5).

### LiveKit Cloud plans (checked 11 Dec 2026)

| Plan | Price | Included | Overage |
|---|---|---|---|
| Build | $0 | 5,000 WebRTC min, 50 GB downstream, 100 concurrent connections | — (good for development) |
| **Ship** | from **$50/month** | 150,000 WebRTC min, 250 GB downstream, 1,000 concurrent connections, 600 egress/transcode min | $0.0005/min, $0.12/GB, video transcode $0.02/min |
| Scale | from $500/month | 1.5 M min, 3 TB, 5,000 concurrent | $0.0004/min, $0.10/GB |

### Cost estimate (live)

> 🟡 **Assumptions:** 2 tracks × 100 live sessions per year, 150 students live per session (the rest watch the recording), 25 min, ~0.75 Mbps per viewer.

| Item | Per month (≈) |
|---|---|
| Participant minutes: 200 × 150 × 25 ÷ 12 ≈ 62,500 | within Ship's 150,000 |
| Downstream: ≈ 21 GB per session × ~17 sessions ≈ 350 GB | 250 GB included + ~100 GB × $0.12 ≈ $12 |
| Recording transcode: ~17 × 25 min ≈ 420 min | within Ship's 600 |
| **Total** | **≈ $62/month (≈ ₹5,300)** |

Students listening in **audio-only** mode cut LiveKit bandwidth sharply; offer it by default on mobile data.

## 4. How it fits together

```mermaid
flowchart LR
  subgraph Recorded
    ME[Media editor<br/>admin portal] -- "1. request upload" --> API
    API -- "2. one-time upload URL" --> ME
    ME -- "3. resumable upload" --> CF[Cloudflare Stream]
    CF -- "4. webhook: ready" --> API
  end
  subgraph Live
    T[Teacher<br/>teacher portal] -- "token from API" --> LK[LiveKit room]
    ST2[Students<br/>web + app] -- "token from API (enrolled only)" --> LK
    LK -- "egress MP4" --> S3[(Our storage<br/>S3 / MinIO)]
    S3 -- "worker imports" --> CF
  end
  API -- "signed playback token" --> ST[Student player<br/>web + app]
  ST -- "HLS" --> CF
  API --> DB[(Postgres)]
```

### Recorded lesson: upload and playback

```mermaid
sequenceDiagram
  participant ED as Media editor (admin portal)
  participant P as SUFFA API
  participant CF as Cloudflare Stream
  participant ST as Student (web/app)
  ED->>P: Create upload for module (title, expected length)
  P->>CF: Create direct upload (signed URLs required, allowed origins)
  CF-->>P: One-time upload URL + video id
  P-->>ED: Upload URL
  ED->>CF: Upload file (resumable)
  CF-->>P: Webhook - ready to stream
  P->>P: Mark media asset ready, QA can publish
  ST->>P: Open lesson
  P->>P: Check enrolment and track, sign token (few hours)
  P-->>ST: Manifest URL containing the token
  ST->>CF: Play HLS
```

### Live class sequence (later phase, D-05)

```mermaid
sequenceDiagram
  participant AC as Academic coordinator
  participant P as SUFFA API
  participant T as Teacher (portal)
  participant LK as LiveKit
  participant ST as Students (web/app)
  participant W as Worker
  participant CF as Cloudflare Stream
  AC->>P: Schedule live session (batch, module, time)
  P->>ST: Reminders (push/WhatsApp/email) 1 day + 15 min before
  T->>P: "Go live" (15 min before start)
  P->>LK: Create room, start recording egress to our storage
  P-->>T: Publisher token
  ST->>P: Open lesson page
  P-->>ST: Subscriber token (enrolled, right track only)
  ST->>LK: Watch, chat, raise hand
  T->>LK: Allow a student to speak (audio)
  T->>P: End class
  LK-->>P: Webhook - egress complete
  P->>W: Job - import recording to Cloudflare Stream, link to module
  W->>CF: Upload from link
  CF-->>P: Ready
  P->>ST: "Recording available"
```

- **Attendance** is recorded from LiveKit participant webhooks (join/leave), so live attendance is exact.
- **Chat moderation:** TA role can delete messages and mute; chat is saved to the session for the record.
- **Rooms per track:** men's and women's sessions are separate rooms; tokens check the student's track.

## 5. Setup rules

**Cloudflare Stream**

- **Two Cloudflare accounts:** development and production. Never use production keys on a developer machine.
- Every video: `requireSignedURLs: true` and `allowedOrigins` set to our domains (plus `localhost` in the development account).
- One **signing key** per account, created once and kept in the secret store. The API signs tokens itself; it does not call Cloudflare for each play.
- Token lifetime: 6 hours. Tokens are issued only after the API checks enrolment, track and lesson release date.
- Video name in `meta.name`: `<SUBJECT>-M<module>-<batch>`, e.g. `FIQH-M07-1448`. `creator` = the uploader's user id.
- Direct uploads set `maxDurationSeconds` close to the real length (it reserves storage until the upload completes).
- One webhook address per account. Production points at the production API. In development, `VIDEO_STATUS_MODE=poll` makes the worker ask Cloudflare for the status instead.

**LiveKit** (later phase, D-05)

- One project per environment. Room name `<batch>-<session-id>`; tokens valid 2 h; students `canPublish: false` until the teacher allows audio; `canPublishData: true` for chat.

**Players**

- Web: our own player (Vidstack or hls.js) so it looks like SUFFA, with `preload` off.
- Flutter: `video_player` / `media_kit` with the HLS manifest URL; `livekit_client` for live.

## 6. Exit plan (avoid lock-in)

- Every master file and every live recording is kept in **our own storage**. Moving providers = re-upload from there with a script.
- The `media` module exposes a `VideoProvider` interface and the `live` module a `LiveProvider` interface; Cloudflare Stream and LiveKit are adapters.
- LiveKit's server is open source; if cloud costs grow, it can be self-hosted later.

## Sources

- [Cloudflare Stream pricing](https://developers.cloudflare.com/stream/pricing) · [Secure your Stream (signed URLs)](https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/) · [Cloudflare Stream docs](https://developers.cloudflare.com/stream/)
- [Bunny Stream pricing](https://bunny.net/docs/stream/pricing) (comparison only; not chosen)
- [LiveKit Cloud pricing](https://livekit.io/pricing) · [LiveKit Flutter SDK](https://github.com/livekit/client-sdk-flutter) · [LiveKit Flutter components](https://github.com/livekit/components-flutter)
