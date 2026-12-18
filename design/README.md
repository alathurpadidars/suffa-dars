# Design prototypes

Clickable prototypes of the three SUFFA interfaces. They hold **no sample records** (everything is added in the admin panel) and are **not production code**. The real apps are built in `apps/web` (Next.js: website and admin) and `apps/mobile` (Flutter). Use these prototypes as the visual and flow reference when building them.

| Prototype | Open | What it shows |
|---|---|---|
| Mobile app | `prototypes/mobile-app/index.html` | The full student journey in a phone frame: splash, welcome, guest home, free courses, Men's and Women's courses, sign in with consent, profile setup, plans, payment states, enrolled home, player, classes, schedule, doubts chat with 4 ustads, progress, profile, privacy policy, light and dark. A bar above the phone switches stage (guest, signed in, enrolled), access, theme and device. |
| Website | `prototypes/website/index.html` | Public site and student area: home with hero, courses, course and lesson pages, Men's and Women's course pages, fees, checkout and payment result, sign in, verify, details, my classes, lesson player, ask a doubt, timetable, about, help, privacy policy, account. A pill at the bottom left switches guest, signed in and enrolled. |
| Super admin panel | `prototypes/admin/index.html` | Dashboard, users, roles and permissions, courses and batches, media, doubts queue, enrolments and payments, finance, announcements, feature flags, audit log, system health. "Preview as" in the sidebar shows how pages change by permission (super admin, admin with and without women's track access, finance, support). |

## How to open

Double-click the `index.html` file, or in VS Code right-click it and choose **Open with Live Server** (extension "Live Server"). No install or build is needed to view them.

## Website and admin panel are connected

The website and the admin panel share one set of data through `prototypes/shared/suffa-store.js` (kept in the browser: records in localStorage, uploaded video, audio and voice files in IndexedDB). It starts empty: no lessons, students, payments, doubts, expenses or announcements. Only the setup is there: the four subjects, the two courses, fee plans, roles, site text and FAQ. Add lessons and videos in admin → Media. Open both from the **same address** (one local server started in the `prototypes` folder, for example Live Server), such as `http://localhost:8080/website/index.html` and `http://localhost:8080/admin/index.html`, in two tabs. A change in one shows in the other at once:

| Made in | Shows in | What |
|---|---|---|
| Website | Admin | New sign-ups (Users), payments (Enrolments and payments), doubts sent to an ustad (Doubts) |
| Admin | Website | Lessons and their video or audio (Media), home page and About text, FAQ (Site content), support contacts (Settings), fees, class day of each subject, the ustad's answer to a doubt, refunds and "End access / Give access", the voice-message feature flag, published announcements (home page badge) |

Admin changes are written to the Audit log. Women's track students and their doubts stay hidden from staff without `track.women.view`. **System → Reset data** clears everything and goes back to the empty start.

This is for the prototype only: the data lives in the browser. In the real apps both sides share data through the API (`apps/api`), and payment status comes only from the payment provider's verified webhook.

The website and admin load fonts from Google Fonts, so they need internet for the right fonts; everything else is local.

## How to edit

- **Admin panel:** edit `prototypes/admin/index.html` directly.
- **Shared data** between website and admin: `prototypes/shared/suffa-store.js`.
- **Website:** edit files in `prototypes/website/src/`, then run `python3 prototypes/website/src/build.py`. It writes `prototypes/website/index.html`. Without Python on Windows, run `powershell -ExecutionPolicy Bypass -File prototypes/website/src/build.ps1`, which gives the same result.
  - Text and boxes fade in as you scroll (`reveal()` in `app.js`): everything that comes into view appears together, in about half a second; the phone picture in the home hero is not animated.
  - When a 3 minute free preview ends, a small window in the middle of the screen asks the guest to sign in, or a signed-in student to join the course (`previewEnded()` in `app.js`).
  - `home.src.html` is the home page and the shared CSS.
  - `extra.css` is the CSS for the other pages.
  - `app.js` has the pages and the router; all data comes from the shared store.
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

- No real personal data. The ustad names ("Ustad for Fiqh" …), prices and dates here are placeholders.
- Fees are sample prices stored as paise. SUFFA confirms the real fees.
- Payment and video status in the real apps come from verified webhooks. The prototypes set them in the browser only.
- Ustad replies in the doubt chat are placeholders. Real answers come only from the ustads.
- Women's track data is hidden unless the staff member has permission. The admin preview shows this.
