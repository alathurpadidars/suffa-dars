# 11 · UI/UX and Design System

## 0. The goal (from the project lead, 11 Dec 2026)

> *"This platform should be the best, user-friendly for any generation and age group — professionals, students, ordinary people, women, senior teachers, people who don't know English or how to use a phone. Minimal and simple, but powerful, feature-rich and advanced."*

The way to get **simple and powerful at the same time** is: a **very simple surface** for the everyday path, with **depth that appears only when someone needs it** (progressive disclosure). See [§11 Design for everyone](#11-design-for-everyone).

## 1. Design principles

1. **Calm and respectful.** Like a clean dars hall: lots of white space, no flashing banners, no music, no gamified noise.
2. **One main action per screen.** "Continue lesson" is always the biggest button.
3. **Malayalam first, readable for all ages.** Large default text, high contrast, large-text mode.
4. **Works on a cheap phone on 3G** in a labour camp in Sharjah and on a laptop in London.
5. **Arabic is treated with care.** Correct RTL, proper fonts, harakat never clipped.
6. **Privacy visible.** Women's track shows no photos of students; anonymous doubt option is clear.

## 2. Brand: the SUFFA app design (V12)

**Decided 17 Dec 2026** by the project lead: the whole project (website, student area, admin, and later the Flutter app) uses the theme of **"SUFFA app UI V12"**, the clickable app prototype the team designed with Claude. It replaces the navy-and-gold theme of alathurpadidars.in chosen earlier the same day ([G6](00-open-questions.md#g-features-and-ux)). TODO(lead): keep the V12 file where every developer can open it (the team drive or Figma), and link it here.

**The look, in one line:** a bright blue for actions, a green for free / done / good news, deep navy surfaces with flowing waves, white cards with soft shadows, on a pale blue page.

| Token (`--suffa-…`) | Value | Use |
|---|---|---|
| `blue` | `#0859df` | Primary: links, active items, solid buttons (white text 6.0 : 1; 6.0 : 1 as text on white) |
| `blue-bright` → `blue-strong` | `#2c7bff` → `#064bd6` | The gradient of the main call to action, with a blue glow under it |
| `blue-light` / `blue-soft` / `blue-tint` | `#9cc4ff` / `#eef5ff` / `#e8f1ff` | Blue on navy (headings, focus ring); tinted pills, chips, selected tabs |
| `logo` | `#1b5fa4` | "ONLINE DARS" in the wordmark |
| `navy` / `navy-deep` | `#06285a` / `#081c42` | Top strip, footer, admin sidebar, dark cards (`surface-sig`: `#0e5298` → navy) |
| `green` | `#48c099` | Accent fills and dots: Free, done, live. **Never as text on white** (2.2 : 1) |
| `green-light` / `green-ink` / `green-soft` | `#6fe3bb` / `#157a58` / `#e7faf8` | Green on navy (9.3 : 1); green text on white (5.3 : 1); green-tinted backgrounds (Free badge, answers) |
| `violet`, `teal` (+ `-soft`) | `#6d4ae0`, `#0e7490` | Extra tile colours (icons on the home page, admin counts) |
| `sparkle` | `#f2c96b` | The small gold star on the hero. Decoration only |
| `track-women` | `#9d174d` on `#fce7f3` | Women's-track badges (6.7 : 1); always with the words "Women's track" |
| `ink` / `muted` / `dim` | `#0b1f4b` / `#5a6b85` / `#8a97ad` | Text (15.9 : 1); secondary text (5.4 : 1); placeholders only |
| `paper` / `paper-alt` | `#ffffff` / `#f5f9ff` | Cards; the page (with a teal and a blue glow: `page-glow`) |
| `line` / `line-strong` | `#dfe9f8` / `#c3d3ea` | Borders |
| `success` / `warning` / `danger` | `#157a58` / `#92400e` / `#b91c1c` | States (each 4.5 : 1 or more on its soft background) |

**Shapes and pieces** (all in `apps/web/components/brand` and `packages/ui`):

- **Hero**: a full-width blue gradient (`#0d63ea` → `#0a43ae` → `#062a66`) with a faint four-pointed-star lattice, a light in the top end corner, a gold sparkle, and a soft wave at the bottom that fades into the page. Inner pages use a smaller version for their title.
- **Cards**: white, radius 20 px, a soft shadow (`--suffa-card-shadow`). Dark cards use `surface-sig` with the flowing waves.
- **Course cards** start with a coloured band: blue for the men's track, green (`#13785e` → navy) for the women's, teal for free series open to everyone. White text on every band stays above 4.5 : 1.
- **Class cards** show the subject's cover picture (`apps/web/assets/covers`). TODO(media): the covers are the V12 placeholders until the media team supplies the real ones; they carry no text and no Quran script.
- **Buttons and badges** are pills or rounded rectangles (radius 12–16 px); the main action is the blue gradient, and on dark surfaces it is white.
- **Phones**: the student area has the app's floating tab bar at the bottom (My learning, My doubts, Profile, Courses).
- **Logo**: the leaf icon from V12 (`apps/web/assets/brand/suffa-icon.png`, also the browser icon) beside the words **SUFFA** (ink; white on navy) over **ONLINE DARS** (logo blue). TODO(lead): an official logo file (SVG) to replace the copy taken from the prototype.

Design tokens live in `packages/ui/src/tokens.css` (CSS variables), are named for Tailwind in `packages/ui/src/theme.css` (`brand` = blue, `accent` = green), and are mirrored to Flutter `ThemeData`. **Dark mode** is a token swap ([G7](00-open-questions.md#g-features-and-ux)).

## 3. Typography

| Script | Font | Notes |
|---|---|---|
| Malayalam | **Anek Malayalam** (used in your PDFs) | 17–18 px base on mobile; line-height 1.7 |
| Latin | **Inter** for text, **Poppins** for headings and buttons (as in V12) | 16 px base; headings bold with tight letter spacing |
| Arabic | **Noto Naskh Arabic** (UI), **Amiri** (long text) | 1.15× size of surrounding text; line-height 2 for harakat |
| Quran | **KFGQPC Uthmanic Script Hafs** (or the font the academic team approves) | Only verified text |

All fonts self-hosted via `next/font` (no third-party requests) and bundled in the app.

## 4. Languages and direction

- UI: **Malayalam** and **English** (switch in header and profile). 🟡 [Q10](00-open-questions.md)
- Academic content: titles in **Arabic + Malayalam** (as in the module distribution PDFs).
- Layout direction stays **LTR** for Malayalam/English UI; Arabic blocks are `dir="rtl"`.
- Use CSS logical properties everywhere so an Arabic UI could be added later.
- Dates: "**1 Ramadan 1448** · Mon 8 Feb 2027" — Hijri first (🟡 [F1](00-open-questions.md#f-language-culture-and-religious-guidelines)).
- Times: student's local time with zone ("9:30 PM IST · 8:00 PM your time (Dubai)").

## 5. Information architecture

```mermaid
flowchart TB
  subgraph Public
    H[Home] --> C[Courses] --> CD[Course detail]
    H --> TCH[Teachers]
    H --> AB[About SUFFA / ADSA]
    H --> FAQ[FAQ & Help]
    H --> POL[Policies]
    CD --> AP[Apply / Sign in]
  end
  subgraph Student
    D[My Learning dashboard] --> CO[Course] --> SUB[Subject] --> L[Lesson]
    D --> SCH[Schedule]
    D --> DB[My doubts]
    D --> R[Results & certificates]
    D --> P[Profile & payments]
    D --> N[Notifications]
  end
  subgraph Teacher
    TD[Teacher dashboard] --> TS[My subjects & classes]
    TD --> TI[Doubt inbox]
    TD --> TG[Grading]
  end
  subgraph Admin
    AD[Admin home] --> AU[Users & roles]
    AD --> AC[Academics: programs, batches, schedule]
    AD --> AM[Media library]
    AD --> AE[Enrolments & payments]
    AD --> AF[Finance]
    AD --> AR[Reports]
    AD --> AS[Settings & flags]
  end
```

## 6. Key screens (MVP)

| Screen | Must show | Notes |
|---|---|---|
| **Home** | Mission line, "Start learning" CTA, 3 subjects with Arabic + Malayalam names, teachers, schedule summary, testimonials, ADSA/Alathurpadi credibility | Fast; static |
| **Course detail** | Track (men/women), duration (Hijri + Gregorian), subjects and module list (expandable), weekly days and time in your zone, fee, what's included, FAQ, Apply | Generated from curriculum data |
| **Sign in** | Phone number with country picker (default by location) → "Send code on WhatsApp" (primary) / "Send by SMS" / "Use email" / Google | Big digits, auto-read OTP on Android |
| **Profile completion** | Name, gender (explains track), country, WhatsApp number, prior study | Max 6 fields |
| **Checkout** | Price, coupon, Razorpay button, refund policy link | Clear "processing…" state |
| **My Learning** | "Continue: Fiqh · Module 7" big card, today's/next live class, progress per subject | |
| **Lesson** | Player (video ↔ audio toggle, speed), Arabic + Malayalam title, reference (e.g. Hadith 09–10), notes PDF, "Ask a doubt", mark complete, next lesson | Player sticky on mobile |
| **Schedule** | List by week; Hijri + local date; live join button appears 15 min before | ICS export |
| **Live class** (P2) | Teacher video, Arabic + Malayalam module title, chat panel (collapsible), raise-hand button, audio-only toggle, "Leave" | Same screen in web and app; women's track shows no student names in chat to other students |
| **Admin – upload lesson** | Pick batch/subject/module → drag file → progress → status (encoding/ready) → publish date | Resumable |

Wireframes: to be drawn in **Penpot** (free, open source) or Figma; link them in each feature issue.

## 7. Key user flows

**First-time student (abroad, phone only)**

```mermaid
flowchart LR
  A[Sees Instagram reel] --> B[Course page in Malayalam]
  B --> C[Apply]
  C --> D[Enter +971 number]
  D --> E[OTP on WhatsApp]
  E --> F[Profile: name, gender, country]
  F --> G[Pay with card / UPI]
  G --> H[Welcome: how to study, add to home screen]
  H --> I[Module 1 preview]
```

**Daily study (returning student):** open app → "Continue" → listen in audio mode on the way to work → mark complete → ask a voice doubt.

**Teacher answers doubts:** notification "5 new doubts" → inbox filtered to their subject → play voice doubt → record voice answer or type → publish to batch.

## 8. Accessibility (WCAG 2.2 AA target)

- Text contrast ≥ 4.5:1; touch targets ≥ 44 × 44 px.
- **Large-text mode** (+25%) and respects system font size.
- All controls keyboard-accessible; visible focus.
- Player: captions slot (future), speed control, keyboard shortcuts.
- `lang` attributes on every Arabic/Malayalam/English block so screen readers switch voices.
- No information by colour alone (men/women tracks also labelled with text).
- Reduced-motion respected.

## 9. Performance budgets

| Metric | Target (mid-range Android, 4G) |
|---|---|
| Largest Contentful Paint (home, course pages) | < 2.5 s |
| Interaction to Next Paint | < 200 ms |
| JS on public pages | < 150 KB gzipped |
| Lesson page usable | < 3 s |
| Flutter APK size | < 30 MB |

## 10. Content and tone

- Malayalam: simple, respectful (use "നിങ്ങൾ"), avoid English jargon in student screens.
- Honorifics as the academic team prefers (e.g. "ഉസ്താദ്", "ﷺ" after the Prophet's name — rendered with a font that supports it).
- Error messages say what to do next: "Code didn't arrive? Send by SMS instead."
- Islamic phrases (Bismillah, salam) only where natural — not as decoration.

## 11. Design for everyone

### 11.1 Who must succeed without help

| User | What can go wrong | Design answer |
|---|---|---|
| Elderly learner, weak eyesight, new to smartphones | Small text, too many buttons, gets lost | Large text by default on first run if the phone uses large fonts; one big "Continue" button; Home always one tap away; no gestures required (every swipe also has a button) |
| Malayalam-only speaker | English words, Latin numerals in instructions | Malayalam is the **default language**; every screen fully translated; no English-only error messages; icons always **with Malayalam labels** |
| Cannot read well | Long text | **Voice guidance**: a 🔊 button on key screens plays a short Malayalam audio explanation; voice doubts; audio-first lessons |
| Woman, privacy-conscious | Fear of being seen or named | No camera ever, no profile photo, private by default; clear privacy line on sign-up |
| Busy worker in the Gulf | 5-minute gaps, bad network | Resume exactly where stopped; audio mode; small downloads; reminders at the time they choose |
| Senior ustad (teacher) | Little tech experience | **Teacher simple mode**: only 3 big actions — "Go live", "Answer doubts", "My classes"; media team handles uploads |
| Young professional / student | Wants power features | Speed controls, bookmarks, notes, search, quizzes, progress stats — under "More" and in settings |
| Family member helping | Sets up the phone for a parent | "Help someone else sign up" guide; account works on the parent's own number; support can call back |

### 11.2 Rules for every screen

1. **One primary action**, visually obvious. At most 3 secondary actions; the rest under "More".
2. **Icon + word**, never icon alone. Minimum 16 px label, 48 × 48 px touch targets.
3. **Plain Malayalam**, short sentences, no jargon ("ക്ലാസ് തുടരുക" not "Resume session").
4. **No dead ends.** Every error says what to do next and offers a button to do it.
5. **Undo instead of "Are you sure?"** where possible.
6. **Same place, same thing.** Bottom bar with 4 tabs only: Home · Classes · Doubts · Profile.
7. **Numbers people know**: show dates as "1 റമദാൻ 1448 · തിങ്കൾ" with the local Gregorian date under it.
8. **Forgiving input**: phone numbers accepted with or without spaces/zero; OTP auto-filled; no passwords.
9. **Works offline gracefully**: clear "No internet — your progress is saved" message, never a blank screen.
10. **Fast**: any screen usable in 3 seconds on a cheap phone.

### 11.3 Simple surface, powerful underneath

| Everyday path (visible) | Power features (one tap away, never in the way) |
|---|---|
| Continue lesson | Playback speed, 10-second skip, chapter list, audio-only, download |
| Today's class / next class | Full schedule, calendar export, Hijri calendar view |
| Ask a doubt (type or speak) | Past doubts search, doubts from classmates on this lesson |
| My progress bar | Detailed stats, quiz history, certificates |
| Notes button | Personal notes, bookmarks at timestamps, kitab PDF |

### 11.4 First-run experience (≤ 60 seconds)

1. Choose language: two big buttons, each written in its own script (മലയാളം / English).
2. Enter phone number → code arrives on WhatsApp → auto-filled.
3. Name, gender (explains why: separate tracks), country.
4. A 30-second **voice + animation tour**: "This is your class. Press here to listen. Press here to ask the ustad."
5. Land on the course page with one button: "Start Module 1".

### 11.5 Usability testing panel

Before each phase release, test with a **panel of 10 real people**: 2 elders (60+), 2 women homemakers, 2 Gulf workers, 1 person who only reads Malayalam, 1 young student, 2 teachers (1 senior). Each does 5 tasks (sign up, play a lesson, switch to audio, ask a voice doubt, find tomorrow's class) **without help**. Any task that 2+ people fail blocks the release until fixed. Results go in `docs/research/`.
