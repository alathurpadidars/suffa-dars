# 0006 · Everything in-platform: Bunny Stream for recorded lessons, LiveKit for live classes

- **Status:** Accepted. The in-platform rule and LiveKit stand; the Bunny Stream choice is **superseded by [0011](0011-cloudflare-stream.md)**
- **Date:** 2026-12-11 (1448-07-02)
- **Deciders:** SUFFA Online (project lead)
- **Related:** J1, D4, D6 · details in [05-video-platform](../05-video-platform.md)

## Context
The first proposal used Zoom/Meet/YouTube for live classes at launch. The project lead decided: **"Everything should be in-built/integrated in the app/web. No external usage needed. (If not possible, build later.)"** Recorded lessons are the main product; most viewers are in India and the Gulf; the team rotates; budget is small.

## Options considered
1. **Bunny Stream (VOD) + LiveKit (live)** — cheapest VOD; LiveKit has React and Flutter SDKs, browser broadcasting with recording (egress), hand-raise/chat, open-source server for later self-hosting.
2. **Cloudflare Stream for both** — one vendor and simple pricing; browser (WebRTC) broadcasts cannot be recorded, so teachers would need an encoder app; chat must be built separately; ~3–5× Bunny's VOD cost for us.
3. **Mux for both** — excellent, but more expensive.
4. **Zoom/Meet/YouTube** — rejected by the in-platform rule.

## Decision
- Recorded lessons on **Bunny Stream**, played in **our own player** in web and app; masters archived in S3.
- Live classes on **LiveKit** (Cloud, Ship plan to start), embedded in web and Flutter; teacher broadcasts from the teacher portal; recordings go to S3 and are imported to Bunny automatically.
- No outside tool is used by students for any feature. If something is not ready, it ships later instead.
- Live is **not** in the launch MVP; it ships in phase 2 (target: second half of Ramadan 1448, latest 1 Shawwal 1448).

## Consequences
- Launch (1 Ramadan 1448) is recorded-only; special classes in early Ramadan are recorded and published.
- `media` module gets a `VideoProvider` interface (Bunny adapter); `live` module gets a `LiveProvider` interface (LiveKit adapter).
- Exact live attendance from LiveKit webhooks.
- Extra running cost ≈ $50–70/month for LiveKit (see [07-finance](../07-finance.md)).
- Revisit self-hosting LiveKit if monthly live cost exceeds ~₹25,000.
