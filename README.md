# SUFFA Online Dars

**An online dars platform by the Alathurpadi Dars Students Association (ADSA)**
Alathurpadi Dars, Melmuri, Malappuram, Kerala · [alathurpadidars.in](https://alathurpadidars.in) · in the tradition of Samastha Kerala Jam'iyyat al-Ulama

Malayalis anywhere in the world can study the classical dars kitabs with recognised asatid, through recorded and live classes, notes, doubt clearing and assessment, on the web and in the Android app.

> **Status:** development started 11 Dec 2026. First batch starts **1 Ramadan 1448 (≈ 8 Feb 2027)**. The pnpm workspace and `apps/web` are scaffolded. The first screens are the public website, the student area and admin (classes, students, payments, doubts), in the theme of the team's app design "SUFFA app UI V12", running on a development mock of the API ([apps/web/README.md](apps/web/README.md)). New here? Begin with [docs/23-start-here.md](docs/23-start-here.md).

| Start here | |
|---|---|
| 🚀 Developers: day one and week one | [docs/23-start-here.md](docs/23-start-here.md) |
| 🧩 How the four developers build in modules | [docs/22-modular-development-guide.md](docs/22-modular-development-guide.md) |
| 🖥️ Dev server (database + storage over Tailscale) | [infra/dev-server/](infra/dev-server/README.md) |
| 📚 Documentation index | [docs/README.md](docs/README.md) |
| ❓ Questions, the accepted defaults, and what is still needed | [docs/00-open-questions.md](docs/00-open-questions.md) |
| 🗺️ Timeline | [docs/08-timeline-and-roadmap.md](docs/08-timeline-and-roadmap.md) |
| 🧭 Decisions | [docs/decisions/](docs/decisions/) |
| 🎓 Curriculum data | [docs/academics/](docs/academics/) |
| 🙋 New developer? Start here | [docs/working-with-ai.md](docs/working-with-ai.md) |
| 💻 Set up your laptop | [docs/run-on-your-laptop.md](docs/run-on-your-laptop.md) |
| 🤖 Rules for AI agents and contributors | [AGENTS.md](AGENTS.md) |
| 🗺️ The project plan: dates, who does what, next issues | [docs/project-plan.md](docs/project-plan.md) |
| 📌 What the project lead has decided | [docs/decision-log.md](docs/decision-log.md) |

## Tech stack

Next.js (TypeScript) · Fastify · PostgreSQL · Amazon S3 (MinIO in development) · Cloudflare Stream (recorded video) · LiveKit (live classes) · Flutter (Android first) · Razorpay · Firebase (SMS OTP, push) · WhatsApp OTP

Development is **local-first**: code runs on each developer's machine and uses a shared dev server over Tailscale. The cloud is for production only.

## Contributing

Read [docs/09-sdlc-and-workflow.md](docs/09-sdlc-and-workflow.md) and [docs/18-environment-setup.md](docs/18-environment-setup.md). All code, comments and docs in English; user-facing content in Malayalam, English and Arabic.

© Alathurpadi Dars Students Association. All rights reserved.
