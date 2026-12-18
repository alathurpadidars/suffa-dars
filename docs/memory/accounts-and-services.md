# Accounts and services

Which outside accounts and services SUFFA uses, who holds them, and what is still to do. **No logins, keys, emails or numbers here**: the repository is public, and logins are held by the project lead. Update this page whenever an account's state changes, and add a journal line.

Last checked: 18 Dec 2026.

| Account or service | Used for | State | Still to do |
|---|---|---|---|
| GitHub `alathurpadidars/suffa-dars` | Code, issues, reviews, CI | Public repository, owned by the personal account `alathurpadidars` (not an organisation). Ruleset on `main` since 16 Dec ([docs/27](../27-github-repository-rules.md)). The developers are collaborators with write access | Two-step sign-in on the owner account; later, perhaps an ADSA organisation (needs an ADR) |
| Dev server `ramshad-pc` | Development database (PostgreSQL 18), storage (MinIO), test mailbox (Mailpit) | Running since 11 Dec on Ramshad's Windows PC, reached over Tailscale. One shared database and bucket for everyone (D-24); older per-person and per-seat databases still exist, unused | Nightly backup task (needs the project lead's yes); Docker disk on the bigger drive; Docker starts at sign-in; Tailscale key expiry off; each developer's settings file handed over privately |
| Tailscale | Private network to the dev server | **One shared Tailscale login** is signed in on every developer's device; there are no per-person Tailscale users (Navar, 18 Dec). So access is controlled per device, not per person | Access rules by device tag |
| Firebase Authentication | All sign-in (D-08) | Development uses the Firebase Auth emulator on each laptop. No Firebase project yet | `suffa-dev` project, then staging and production (after the local finish line, D-25) |
| Resend | Email (ADR 0014, [docs/24](../24-email.md)) | Account exists since 16 Dec. Development uses Mailpit | Choose and verify the sending domain; DNS records in Cloudflare; a new sending-only key once verified, and delete the old one |
| Cloudflare | DNS for `alathurpadidars.in`; Stream for video (ADR 0011) | DNS is on Cloudflare. Who holds that account: TODO(lead) | Stream account for development |
| Razorpay | Website payments (D-03) | Development uses test keys and `pnpm pay:confirm` | Live account (issue #20) |
| Google Play Console | Android app ([docs/25](../25-play-store.md)) | Decided 16 Dec: an **organisation** account in ADSA's name. D-U-N-S number requested through Apple's free lookup on 16 Dec | Chase D-U-N-S if nothing by about 23 Dec; open the account; verify the website in Search Console |
| Apple Developer | iPhone app, after Android (D-26, [docs/26](../26-app-store.md)) | 18 Dec: an individual enrolment was started and Apple put it under review; the project lead then said he wants the organisation account | Ask Apple support to cancel or switch it; enrol ADSA as an organisation with the D-U-N-S number; join the Small Business Program |
| Figma "SUFFA App UI V12" | The final design (D-01) | Not shared with the agents' Figma account; the prototype link opens in a browser | Share the file with that account so agents can read frames |
| Domain `alathurpadidars.in` | Website, email | No mail records yet | Sending domain for email; a work email for Apple |
| Hosting (staging, production) | — | Not chosen, and not discussed until the whole admission works on laptops (D-12, D-25) | Later |
