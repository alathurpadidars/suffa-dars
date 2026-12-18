# 16 · Academics

## 1. Academic structure

```mermaid
flowchart TB
  PR[Paid course / track<br/>Men 1-year · Women 2-year] --> Y[Program year]
  Y --> SU[Subject<br/>Fiqh · Tasawwuf]
  SU --> K[Kitab<br/>كتاب المتفرد · الأربعون النووية · …]
  SU --> MO[Modules 1–28 teaching<br/>29–30 revision]
  PR --> BA[Batch<br/>e.g. 1448-MEN, 1448-WOMEN]
  BA --> SE[Sessions<br/>dated classes, recorded or live]
  MO --> SE
  BA --> SP[Special classes ×10]
  FR[Free courses<br/>Tahseen al-Qira'ah · Qasas al-Nabiyyin]
```

**Courses** (decision log D-01, D-02): the paid courses are the Men's course (1 year) and the Women's course (2 years), each with two subjects, Fiqh and Tasawwuf. **Tahseen al-Qira'ah** (video) and **Qasas al-Nabiyyin** (audiobook) are **free courses**, not subjects of the paid courses: they have no fee.

Current offering and full module lists: [`academics/`](academics/). Database model: [06 §3](06-database.md#3-curriculum-model-built-from-the-academic-pdfs).

## 2. Academic roles

| Role | Responsibilities |
|---|---|
| **Academic Committee** | Approves curriculum, kitabs, teachers, assessment policy, results |
| **Academic manager** | Runs the academic year: batches, schedule, teacher assignments, results, certificates |
| **Academic coordinator** (per track) | Day-to-day: announcements, attendance follow-up, student counselling, escalations |
| **Ustad / Ustada** | Teaches modules, answers doubts, grades, joins live sessions |
| **Teaching assistant** | First-line answers to routine doubts, moderates chat/forum, flags fiqh questions to the ustad |
| **Content editor (academic)** | Notes PDFs, Arabic overlays, module titles, glossary |

## 3. Academic year cycle

| When (Hijri) | Activity | Platform |
|---|---|---|
| Rajab | Curriculum review for next year; teacher assignments; fee approval | Curriculum versioning (CURR-07) |
| 1 Sha'ban | Admissions open | ENRL |
| Sha'ban | Recording buffer built; orientation materials | MEDIA |
| 1 Ramadan | Batch starts; welcome session | Schedule generator (ACAD-01) |
| Every class day | Lesson released (recorded) or live session | LEARN, LIVE |
| Monthly | Live doubt session; progress review; inactive follow-up | DOUBT-06, PROG-03 |
| After each module | Optional module quiz | ASSESS-01 |
| Mid-year (≈ Muharram) | Feedback survey | COMM-03 |
| Rajab–Sha'ban | Final exams per subject; Tahseen recitation assessment | ASSESS-02, 03 |
| 20 Sha'ban | Batch ends; results; certificates | ACAD-05, CERT |

## 4. Scheduling rules (schedule generator)

Input: batch start (Hijri + override), weekdays per subject (🟡 Mon/Wed/Sat), local class time and time zone, holidays (Eid weeks, exam breaks), number of modules (30) and specials (10).

Rules:
1. Spread each subject's 30 modules evenly between start and end (≈ 3 per month, C1).
2. Skip holidays; if a date falls in a holiday, move to the next allowed weekday.
3. Revision modules (29–30) are placed in the last month.
4. Specials are spread roughly monthly and flagged for the academic manager to fix exact dates.
5. Release time for recorded lessons = class time; students can watch any time after.
6. Every session gets both `scheduled_at` (UTC) and `hijri_date`.
7. The academic manager can drag-and-drop to adjust; changes notify students.

## 5. Assessment

> 🟡 **Assumptions** (C7, C8).

| Component | Fiqh | Tasawwuf | Tahseen (free course) | Weight |
|---|---|---|---|---|
| Module quizzes (MCQ, auto) | ✅ | ✅ | ✅ (theory) | 20% |
| Attendance / completion ≥ 75% | ✅ | ✅ | ✅ | required |
| Final exam (MCQ + short answer, time window) | ✅ | ✅ | — | 80% |
| Recitation submission (audio, graded by ustad with rubric) | — | — | ✅ | 80% |

Pass mark 40% per subject (🟡). Grades published only by the academic manager. Question banks are written **only by teachers/academic team** (never AI-generated, [`AGENTS.md`](../AGENTS.md#hard-rules) hard rule 1).

## 6. Certificates

- Issued per completed track-year; bilingual (Arabic + Malayalam/English).
- Contents: student name (as on profile, Latin + Malayalam), track, year, subjects with kitabs, Hijri + Gregorian dates, signatures (🟡 Principal + ADSA President, C8), certificate code + QR to `/verify/<code>`.
- Can be revoked (e.g. error) with a reason; verification page then says "revoked".

## 7. Doubt clearing policy

1. Students ask doubts **on the lesson** they relate to; text or voice.
2. TA answers routine questions (which page, what a word means). **Any fiqh ruling question goes to the ustad.**
3. Answers are scoped to "this lesson's context"; personal fatwa requests are politely referred to a local qualified scholar or the ustad offline.
4. Target: 90% answered within 72 hours; escalation to the academic manager after that.
5. Inappropriate content → hidden by TA, reviewed by coordinator.

## 8. Teacher onboarding

1. Academic Committee approves the teacher.
2. Academic manager sends an invitation from the admin portal.
3. Teacher signs the **content licence** (recordings may be used by SUFFA for N years — 🟡 L1).
4. 30-minute orientation: studio, "Go live" button, doubt inbox, grading.
5. Honorarium details recorded in finance (🟡 B8).

## 9. Quality assurance

- Each subject has a **reviewer** (senior ustad) who watches a sample of lessons per month.
- Student feedback survey per subject (mid-year and end).
- Academic dashboard shows completion, quiz scores, doubt volume per module → highlights hard modules to improve next year.
