# Module: notifications

The emails a student gets about their own admission: the **receipt** of each payment and the **welcome** email when their place turns active. Rules: [docs/24-email.md](../../../../../docs/24-email.md). Text: `email.receipt.*`, `email.welcome.*` in [`packages/i18n`](../../../../../packages/i18n/messages/en/email.json).

|                 |                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Owner**       | Lane 2, sign-in and payments (Muhammed Navar). TODO(lead): name the backup owner                                 |
| **Tables**      | `email_deliveries` (`packages/db/src/schema/notifications.ts`)                                                   |
| **Uses**        | `app.email`; `getContact()` from users, `getPaymentFacts()` from payments, `getEnrolmentFacts()` from enrolments |
| **Listens to**  | `payment.confirmed` (receipt; welcome too when it opened the place), `enrolment.activated` (welcome)             |
| **Events sent** | None                                                                                                             |
| **Permissions** | None: no endpoints                                                                                               |

## Rules

- **Only after the change is saved:** payments sends `payment.confirmed` after the webhook's transaction commits (never from the browser); enrolments sends `enrolment.activated` after an enrolment by hand. The emails go out in the background (`src/core/events.ts`), after the answer.
- **Once each:** `email_deliveries` has one row per email (kind and payment or enrolment id, unique). A repeated event finds the row and sends nothing. The provider also gets an idempotency key (`receipt:<payment id>`).
- **Language:** the person's own (`users.locale`, Malayalam by default). The Malayalam text is still the English copy until a reviewer translates it (`packages/i18n/NEEDS_TRANSLATION.md`). Dates are India's calendar; month names come from the language.
- **Money** is shown from paise without floats (`format.ts`): 50000 is ₹500, 89950 is ₹899.50.
- **No email address** (signed in with a phone number): nothing is sent, and the row says `no_address`. WhatsApp messages come later.
- **A failed send** is marked `failed` and not tried again yet: retries come with the worker (pg-boss).
- **In development** the emails land in Mailpit on the dev server (http://ramshad-pc:8025), like every email (`EMAIL_PROVIDER=smtp`).

## Not here yet

- A PDF receipt (docs/07-finance.md, `receipts.pdf_key`) and the receipt's legal details. TODO(lead): what a receipt must show (ADSA's address, PAN, GST if any), with the CA.
- A link to the website in the emails: the domain is not chosen yet (TODO(lead)).
