# 0011 · Cloudflare Stream for recorded lessons

- **Status:** Accepted
- **Date:** 2026-12-11 (1448-07-02)
- **Deciders:** SUFFA Online (project lead)
- **Related:** J1 · supersedes the Bunny Stream choice in [0006](0006-video-in-platform.md) · details in [05-video-platform](../05-video-platform.md)

## Context
[ADR 0006](0006-video-in-platform.md) set the rule that everything runs inside SUFFA and chose Bunny Stream for recorded lessons on cost. On the evening of 11 Dec 2026 the project lead chose **Cloudflare Stream** and has already set up the account. The in-platform rule and the LiveKit choice for live classes are unchanged.

## Options considered
1. **Cloudflare Stream** — one simple price per minute, the same price in India and the Gulf, signed URLs, resumable uploads, webhooks, plays in any HLS player. No DRM. About 4 to 5 times Bunny's delivery cost at our size.
2. **Bunny Stream** (previous choice) — cheapest, optional DRM, more settings to learn.

## Decision
- Recorded lessons are stored, encoded and delivered by **Cloudflare Stream**, played in **our own player** on web and in the Android app.
- Every video has `requireSignedURLs` on. The API signs short-lived playback tokens with **our own signing key** for enrolled students only, and `allowedOrigins` is limited to our domains.
- Uploads go **directly from the admin portal to Cloudflare** (resumable TUS upload) with a one-time URL issued by our API.
- Master files are still archived in our own storage (MinIO in development, S3 in production), so we can move provider again.
- **Two Cloudflare accounts:** one for development and one for production, so test code can never delete a real lesson.
- Live classes stay on **LiveKit** in phase 2 as decided in ADR 0006. Recordings are imported into Cloudflare Stream.

## Consequences
- **Price** (checked 11 Dec 2026): $5 per 1,000 minutes stored per month (prepaid) and $1 per 1,000 minutes delivered. Encoding and upload are free. Estimate for 300 students: about **$885 a year** (was about $170 with Bunny). See [07-finance](../07-finance.md).
- Delivery is billed **per minute, not per gigabyte**, so audio-only mode saves students' mobile data but does not lower our bill.
- **No DRM.** Protection is signed URLs, allowed origins and the student's name shown over the player. Question D6 stays open if piracy becomes a real problem.
- Cloudflare allows **one webhook address per account**. In development the API can also poll the video's status, so each developer does not need a public address.
- `media` keeps its `VideoProvider` interface; the adapter is now `cloudflare-stream`. Database value `provider = 'cloudflare_stream'`.
- Open point for phase 2: Cloudflare Stream Live could carry simple one-way broadcasts with one vendor, but browser broadcasts cannot be recorded there. Decide before live work starts ([R6](../00-open-questions.md#r-local-first-development-and-the-11-dec-evening-decisions)).
- Revisit if video cost passes ₹15,000 a month.
