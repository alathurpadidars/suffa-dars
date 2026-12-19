# SUFFA Online Dars — Project Documentation

> **SUFFA Online Dars** is an online dars platform by the **Alathurpadi Dars Students Association (ADSA)**, Alathurpadi Dars, Melmuri, Malappuram, Kerala ([alathurpadidars.in](https://alathurpadidars.in)), in the tradition of Samastha Kerala Jam'iyyat al-Ulama.
> It brings traditional dars kitab teaching by recognised asatid to Malayalis anywhere in the world who cannot sit in a physical dars.

**Status:** 19 Dec 2026 · [Current project status report](project-status/2026-12-19.md) · What we build now and by when: [project plan](project-plan.md) · What is decided, and what is still needed from the project lead: [decision log](decision-log.md)

## How to read these docs

Every statement that comes from a **default** in the open-questions list (accepted on 11 Dec 2026; [archived copy](https://github.com/alathurpadidars/suffa-dars/blob/78ee9d4676a6db91210afa1dccd055e1e7f326f0/docs/00-open-questions.md)), not from the project lead's own words, is marked like this:

> 🟡 **Assumption** (Q2): the first batch is paid.

On 11 Dec 2026 the project lead accepted all the defaults, so these are working decisions. The mark stays so that each one is easy to find if its answer changes; a change is recorded in the [decision log](decision-log.md), which wins over every other doc, and a big one also in [`decisions/`](decisions/).

## Reading order

| If you are… | Read |
|---|---|
| **A committee member / decision maker** | [project plan](project-plan.md) → 01 → 02 → 03 → 07 |
| **A new student developer** (start here!) | **[Working with AI](working-with-ai.md)** → [Run SUFFA on your laptop](run-on-your-laptop.md) → [project plan](project-plan.md) → 22 → 04 → the module you will work on |
| **The academic team** | 16 → `academics/` → 02 → 03 |
| **The media team** | 15 → 05 |
| **Marketing team** | 17 → 01 |
| **Finance team** | 07 → 19 |

## Contents

| # | Document | What it covers |
|---|---|---|
| 01 | [Project overview](01-project-overview.md) | Vision, mission, scope, stakeholders, governance, success metrics |
| 02 | [Users and roles](02-users-and-roles.md) | Personas, roles, permission matrix |
| 03 | [Features and services](03-features-and-services.md) | Full feature catalogue by module, priority and phase |
| 04 | [Architecture](04-architecture.md) | Tech stack, system diagram, monorepo, modular design, hosting |
| 05 | [Video platform](05-video-platform.md) | Cloudflare Stream (recorded) and LiveKit (live): how they work for us, costs, setup rules |
| 06 | [Database](06-database.md) | Data model (ERD), tables, conventions, migrations |
| 07 | [Finance and payments](07-finance.md) | Pricing, Razorpay flows, expenses, budget, profit, reports |
| 09 | [CI, testing and releases](09-sdlc-and-workflow.md) | CI checks, testing strategy, environments and releases, versioning |
| 11 | [UI/UX and design system](11-ui-ux.md) | Brand, languages, RTL, fonts, key screens, user flows, accessibility |
| 12 | [Frontend (Next.js)](12-frontend.md) | Web app structure and conventions |
| 13 | [Backend API (Fastify)](13-backend-api.md) | API modules, endpoints, auth, jobs |
| 14 | [Mobile app (Flutter)](14-mobile-app.md) | App scope, architecture, offline, store release |
| 15 | [Media and production](15-media-and-production.md) | Recording, editing, upload pipeline, storage layout |
| 16 | [Academics](16-academics.md) | Curriculum model, academic operations, assessment, certificates |
| 17 | [Digital marketing](17-digital-marketing.md) | Audience, channels, funnel, content calendar, metrics |
| 18 | [Settings and accounts](18-environment-setup.md) | Environment variables and the outside accounts ADSA owns |
| 19 | [Security, privacy and legal](19-security-privacy-legal.md) | Security controls, DPDP Act, policies, content licences |
| 20 | [Handover and maintenance](20-handover-and-maintenance.md) | Keeping the project alive across student generations |
| 21 | [Operations and support](21-operations-and-support.md) | Support desk, moderation, incidents, runbooks |
| 22 | [Module guide](22-modular-development-guide.md) | How a module is built: its files, what may import what, events, contracts, tables, shared packages, tests, flags, README |
| 24 | [Email (Resend)](24-email.md) | Sign-in codes and notifications by email: sending domain and DNS, keys, Better Auth settings, webhooks, limits, setup checklist |
| 25 | [Google Play](25-play-store.md) | Opening the Play Console account and publishing the first Android release: account type, closed test, store listing, data safety, signing, dates |
| 26 | [Apple App Store](26-app-store.md) | Apple developer account for ADSA (D-U-N-S, domain email, fee waiver) and App Store rules for the later iOS app |
| 27 | [GitHub repository rules](27-github-repository-rules.md) | `main` branch protection, merge settings, CI checks, CODEOWNERS, access and security settings |
| — | [Project plan](project-plan.md) | **The one plan every chat follows:** dates, lanes and owners, the open issues and what each waits for |
| — | [Project status report (19 Dec 2026)](project-status/2026-12-19.md) | Current progress against the plan, open risks and next steps |
| — | [Working with AI](working-with-ai.md) | **Start here as a developer:** how to start a chat with the agent and what to check |
| — | [Run SUFFA on your laptop](run-on-your-laptop.md) | Set up your laptop once, step by step: programs, Tailscale, settings, database, start everything |
| — | [Admissions test list and go-live checklist](admissions-test-list.md) | The tests every person runs on 22 Dec (three devices, two languages), and what must be true before admissions go live on 23 Dec |
| — | [Project memory](memory/README.md) | **The project's memory:** day-by-day journal, processes, lessons, state of outside accounts; what goes where |
| — | [Decision log](decision-log.md) | What the project lead has decided; wins over any older doc |
| — | [Glossary](glossary.md) | Product words (course, subject, lesson, plan …), dars and technical terms |
| — | [Decisions (ADRs)](decisions/) | Architecture Decision Records |
| — | [Academics data](academics/) | Course structure and module distribution (from the PDFs) |
| — | [Dev server](../infra/dev-server/README.md) | Compose file and scripts for the shared development database and storage |

## Documentation rules

1. **Docs live in the repo** next to the code and change in the same pull request as the code.
2. **English** for all docs and code, so that any future developer can maintain them. Malayalam and Arabic are used for user-facing content and academic data.
3. Every module has a `README.md` with an **owner** and a **backup owner** (see [20](20-handover-and-maintenance.md)).
4. Big or hard-to-reverse choices get an **ADR** in [`decisions/`](decisions/).
5. Diagrams are written in **Mermaid** (renders on GitHub), never as images that nobody can edit.
