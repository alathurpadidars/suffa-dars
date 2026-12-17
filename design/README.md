# Design prototypes

Clickable prototypes of the three SUFFA interfaces. They use **sample data only** and are **not production code**. The real apps are built in `apps/web` (Next.js: website and admin) and `apps/mobile` (Flutter). Use these prototypes as the visual and flow reference when building them.

| Prototype | Open | What it shows |
|---|---|---|
| Mobile app | `prototypes/mobile-app/index.html` | The full student journey in a phone frame: splash, welcome, guest home, free courses, Men's and Women's courses, sign in with consent, profile setup, plans, payment states, enrolled home, player, classes, schedule, doubts chat with 4 ustads, progress, profile, privacy policy, light and dark. A bar above the phone switches stage (guest, signed in, enrolled), access, theme and device. |
| Website | `prototypes/website/index.html` | Public site and student area: home with hero, courses, course and lesson pages, Men's and Women's course pages, fees, checkout and payment result, sign in, verify, details, my classes, lesson player, ask a doubt, timetable, about, help, privacy policy, account. A pill at the bottom left switches guest, signed in and enrolled. |
| Super admin panel | `prototypes/admin/index.html` | Dashboard, users, roles and permissions, courses and batches, media, doubts queue, enrolments and payments, finance, announcements, feature flags, audit log, system health. "Preview as" in the sidebar shows how pages change by permission (super admin, admin with and without women's track access, finance, support). |

## How to open

Double-click the `index.html` file, or in VS Code right-click it and choose **Open with Live Server** (extension "Live Server"). No install or build is needed to view them.

The website and admin load fonts from Google Fonts, so they need internet for the right fonts; everything else is local.

## How to edit

- **Admin panel:** edit `prototypes/admin/index.html` directly.
- **Website:** edit files in `prototypes/website/src/`, then run `python3 prototypes/website/src/build.py`. It writes `prototypes/website/index.html`.
  - `home.src.html` is the home page and the shared CSS.
  - `extra.css` is the CSS for the other pages.
  - `app.js` has the pages, the router and the sample data.
  - `header.html` and `footer.html` are the site header and footer.
- **Mobile app:** edit `prototypes/mobile-app/src/app.src.html`, then run `python3 prototypes/mobile-app/src/build.py`. It puts the images into one file, `prototypes/mobile-app/index.html`.
- **Privacy policy** text for both is in `content/privacy-policy.txt`. Its placeholders (date of publication, names, the official email and support number) must be filled by SUFFA and reviewed by a lawyer before launch.

## Theme used in the prototypes

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F5F9FF` | `#061532` | Page background |
| `surface` | `#FFFFFF` | `#0C2552` | Cards |
| `line` | `#DFE9F8` | `#1B3B75` | Borders |
| `ink` | `#0B1F4B` | `#EEF4FF` | Text |
| `muted` | `#5A6B85` | `#A3B6D9` | Secondary text |
| `blue` | `#0859DF` | `#0859DF` (text `#7FB0FF`) | Primary buttons, links |
| `green` | `#48C099` | `#48C099` (text `#6FE3BB`) | Success, free, women's course cards |
| Hero gradient | `#0D63EA → #0A43AE → #062A66` | same | Heroes, sidebar, banners, with a faint star pattern and a green-to-blue wave |
| Subject colours | Fiqh `#0859DF`, Tasawwuf `#178A63`, Tahseen `#0E7490`, Qasas `#6D4AE0` | same | Charts, ustad avatars, timetable |
| Fonts | Poppins (headings), Inter (text) | | Malayalam and Arabic fonts as in docs/11 §3 |
| Radius | cards 20–28 px, buttons pill (999 px) | | |

> These colours come from the team's Figma design, not the brand table in [docs/11-ui-ux.md §2](../docs/11-ui-ux.md#2-brand-from-the-pdfs). That table is still "to confirm" (open question G6). Once the brand is confirmed, put the final values in `packages/ui/tokens.css` and Flutter `ThemeData`.

## Rules that still apply

- No real personal data. Names, numbers, prices, dates and ustad names here are samples.
- Fees are sample prices stored as paise. SUFFA confirms the real fees.
- Payment and video status in the real apps come from verified webhooks. The prototypes only show demo states.
- Ustad replies in the doubt chat are placeholders. Real answers come only from the ustads.
- Women's track data is hidden unless the staff member has permission. The admin preview shows this.
