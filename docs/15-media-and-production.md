# 15 · Media and Production

## 1. Media team roles

| Role | Responsibility |
|---|---|
| **Media lead** | Plans recording schedule with academic coordinator; quality standards; equipment |
| **Recording operator** | Sets up camera, mic, light; records; backs up raw files the same day |
| **Editor** | Trims, adds intro/outro card, normalises audio, exports, uploads |
| **QA reviewer** | Watches at 1.5× to check audio, missing parts, wrong module; approves publish |
| **Live producer** (from P2) | Sets up the teacher's laptop for in-app live, watches the stream, moderates chat with TA |

## 2. Studio corner (one-time setup)

> 🟡 **Assumption** ([D1](00-open-questions.md#d-classes-recorded-live-schedule)): a quiet room at the dars.

| Item | Suggestion | Notes |
|---|---|---|
| Camera | Recent smartphone (1080p) on a tripod, or a mirrorless camera with clean HDMI | Phone is enough for 720p delivery |
| Audio | **2 wireless lapel mics** (teacher + backup) | Audio quality matters more than video for dars |
| Light | 2 LED panels with diffusers (key + fill) | Avoid window backlight |
| Background | Plain wall or bookshelf with kitabs; small SUFFA logo | No human/animal images (🟡 [F3](00-open-questions.md#f-language-culture-and-religious-guidelines)) |
| Kitab view | Second phone/document camera over the kitab, or slides with the Arabic text | Students follow the text |
| Laptop | For in-app live (P2): laptop + USB mic/lapel receiver + wired internet | Teacher clicks "Go live" in the teacher portal |
| Storage | 2 external SSDs (raw backup) | Raw files kept until the master is in S3 |
| Network | Wired broadband + mobile hotspot backup | For live |

Budget ≈ ₹60,000 ([07-finance](07-finance.md#7-year-1-budget-draft)).

## 3. Recording standards

| Setting | Value |
|---|---|
| Resolution | 1080p record → delivered at 360p/480p/720p |
| Frame rate | 25 or 30 fps |
| Audio | 48 kHz, mono voice, peak −6 dB, loudness normalised to **−16 LUFS** |
| Length | One module per video, 20–30 min ([C14](00-open-questions.md#c-academics-and-curriculum-from-your-pdfs)) |
| Intro | 5-second card: SUFFA logo + subject (Arabic + Malayalam) + module number |
| Outro | 5-second card: "Next: Module X" — no music ([F4](00-open-questions.md#f-language-culture-and-religious-guidelines)) |
| On-screen text | Kitab text / key terms as overlays where helpful (prepared by academic team) |

## 4. Production pipeline

```mermaid
flowchart LR
  PL[Plan<br/>module list + dates] --> RC[Record]
  RC --> BK[Backup raw<br/>to SSD same day]
  BK --> ED[Edit<br/>trim, cards, audio]
  ED --> UP[Upload in admin portal<br/>→ Cloudflare Stream]
  UP --> EN[Encoding<br/>automatic]
  EN --> QA[QA review<br/>checklist]
  QA -- issues --> ED
  QA -- approved --> SC[Schedule release<br/>date/time]
  SC --> PB[Published to students]
  UP --> AR[Master archived<br/>to S3 Glacier]
```

**Live classes (from P2):** recording is automatic. After "End class", the worker imports the recording to Cloudflare Stream; the editor only trims start/end if needed and the QA reviewer approves before it replaces the live session in the lesson list.

## 5. Production calendar

- Stay **at least 4 weeks ahead** of the release schedule (≈ 36 recorded classes buffer across 3 subjects).
- Before launch: record **modules 1–10 of each subject** (≈ 30 videos) by **25 Jan 2027**.
- Ramadan: record in the morning or after Tarawih as teachers prefer; avoid last 10 nights.

| Status board column | Meaning |
|---|---|
| Planned | Module and teacher fixed, date booked |
| Recorded | Raw files backed up |
| Edited | Export ready |
| Uploaded | In Cloudflare Stream, ready to play |
| QA passed | Approved |
| Scheduled | Release date set in platform |
| Live | Students can watch |

This board is part of the admin **Media library** (MEDIA-06); until then, a GitHub Project board.

## 6. Storage layout (S3 in production, MinIO on the dev server; one bucket per environment)

```
s3://suffa-<env>-media/
├── masters/<batch>/<subject>/<module>/<yyyymmdd>-take<n>.mp4    → Glacier Deep Archive after 30 days
├── live-recordings/<batch>/<session-id>.mp4                       → imported to Cloudflare Stream, then Glacier after 30 days
├── notes/<subject>/<module>/<lang>-v<n>.pdf
├── kitabs/<kitab-code>/<file>.pdf
├── images/teachers/<user-id>.webp
├── voice-doubts/<batch>/<doubt-id>.m4a                            → deleted 1 year after batch end
├── receipts/<fy>/<receipt-no>.pdf
└── certificates/<batch>/<code>.pdf
```

- Bucket is **private**; access via presigned URLs only.
- Server-side encryption on; versioning on for `notes/` and `kitabs/`.
- Lifecycle rules as noted above.

## 7. Documents and notes

- Notes are prepared by the academic team in Malayalam (Arabic quotes inline), exported to **PDF/A** with embedded fonts (Anek Malayalam, Noto Naskh Arabic).
- File naming: `<SUBJECT>-M<module>-notes-ml-v<n>.pdf`.
- Kitab PDFs only if we have the right to share them ([E2](00-open-questions.md#e-documents-notes-doubt-clearing-assessments)).

## 8. QA checklist (per video)

- [ ] Correct subject and module number in the intro card and title
- [ ] Audio clear, no clipping, no long silences; same loudness as other lessons
- [ ] Start and end trimmed; no private conversation left in
- [ ] Arabic overlays correct (checked by academic team)
- [ ] Duration within 20–30 min (or note why)
- [ ] Notes PDF attached and opens on a phone
- [ ] Release date set correctly in Hijri and local time
