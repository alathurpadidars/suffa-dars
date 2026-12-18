# Module: payments

Paying for an enrolment on the website with Razorpay. Words: [glossary](../../../../../docs/glossary.md). Rules: [docs/07-finance.md](../../../../../docs/07-finance.md) §4, `AGENTS.md` rules 4 (paise) and 5 (webhooks). Contract: `Payment`, `StartPaymentResponse`, `CheckoutResultRequest` in [`packages/contracts/src/admissions.ts`](../../../../../packages/contracts/src/admissions.ts).

|                 |                                                                                                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Owner**       | Lane 2, sign-in and payments (Muhammed Navar). TODO(lead): name the backup owner                                                                                       |
| **Tables**      | `payments`, `payment_events`, `receipt_counters` (`packages/db/src/schema/payments.ts`)                                                                                |
| **Uses**        | `app.razorpay` (`src/providers/razorpay`); `getEnrolmentToPay()`, `applyConfirmedPayment()` from enrolments; `getCourseFacts()` from courses; `getPeople()` from users |
| **Events sent** | `payment.confirmed` (after the webhook's transaction commits): the receipt and welcome emails                                                                          |
| **Permissions** | None for a student's own payments. Staff lists: `payment.view`, and `women_track.view` for women's-track payments                                                      |

## Endpoints

| Method and path                                 | Answer                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /v1/me/enrolments/{enrolmentId}/payments` | `StartPaymentResponse`: a pending payment and the Razorpay order for Checkout, 201; the same order again while it waits, 200. 404 `ENROLMENT_NOT_FOUND`; 409 `PAYMENT_NOT_DUE`, `PLAN_RETIRED`; 502 `PAYMENT_PROVIDER_FAILED`; 503 `PAYMENTS_NOT_SET_UP`                                                                                                  |
| `GET /v1/me/payments`                           | `ListPaymentsResponse`: my payments, newest first                                                                                                                                                                                                                                                                                                         |
| `GET /v1/me/payments/{paymentId}`               | `Payment`; the result page asks again every few seconds while it is `pending`. 404 `PAYMENT_NOT_FOUND`                                                                                                                                                                                                                                                    |
| `POST /v1/me/payments/{paymentId}/checkout`     | `CheckoutResultRequest` (what Checkout hands the website) → `Payment`, still `pending`. 400 `CHECKOUT_SIGNATURE_BAD`                                                                                                                                                                                                                                      |
| `POST /v1/payments/razorpay/webhook`            | Razorpay's server only. 204. 400 `WEBHOOK_SIGNATURE_BAD`, `WEBHOOK_INVALID`                                                                                                                                                                                                                                                                               |
| `GET /v1/admin/payments`                        | Staff with `payment.view`: `StaffPaymentPage` (`packages/contracts/src/staff.ts`), newest first, each with its student and Razorpay's ids. `ListStaffPaymentsQuery`: `status`, `userId`, `q` (part of a receipt number or Razorpay id), `limit`, `cursor`. Women's-track payments only with `women_track.view`; showing them writes `payment.list_viewed` |
| `GET /v1/admin/payments/{paymentId}`            | Staff with `payment.view`: `StaffPayment`. 404 for an unknown payment or one hidden by the women's-track rule; reading a women's-track payment writes `payment.viewed`                                                                                                                                                                                    |

The student's endpoints are `no-store`.

## Rules

- **Only the webhook makes a payment paid** and the enrolment active (`AGENTS.md` rule 5). Checkout's answer is checked, but changes nothing: the website shows "Do not pay again" until the payment turns `paid`.
- **The amount** is the plan's price in the database, in paise, when the payment starts. A webhook with another amount or currency is never accepted: the payment stays pending, and `payment.amount_mismatch` goes to the audit log for finance.
- **The webhook's signature** (`X-Razorpay-Signature`, HMAC-SHA256 with the webhook secret) is checked on the exact body before anything is read.
- **Each event once:** `payment_events` keeps every event id acted on. A payment already paid (Razorpay sends `payment.captured` and then `order.paid`) is not paid twice. `payment.failed` is ignored: it is one failed try, and Checkout may still succeed on the same order.
- **One order at a time:** while a payment waits, starting again hands back the same Razorpay order, so a student can't pay twice for two orders.
- **Paid months** follow D-20 (`applyConfirmedPayment()` in enrolments): from the first class day, or from the payment for anyone who pays after classes start.
- **Receipt numbers** run from 1 in each Indian financial year (April to March): `SUFFA-2026-27-00001`. TODO(lead): confirm the format with the CA.
- **Test keys only:** `RAZORPAY_KEY_ID` must start with `rzp_test_` (`src/env.ts`). Without the three `RAZORPAY_*` settings the API starts, and paying answers 503.
- **No payer details are stored:** the webhook's email and phone number are read past, never saved.

## Not here yet

- Renewals (paying again before the paid months end) and refunds (`payment.refund`, finance approval).
- A payment record for enrol by hand (#32 writes the reason to the audit log only).
- The daily reconciliation with Razorpay (docs/07-finance.md §4) and marking old pending payments as failed.

## Try it on your laptop

1. In the Razorpay dashboard, switch to **Test mode** and make a key (TODO(lead): the ADSA Razorpay account, issue #20). Put the three `RAZORPAY_*` lines in your `.env` (never in chat or issues).
2. Pay on the website with a Razorpay test card. Razorpay's webhook cannot reach a laptop, so the payment stays `pending`.
3. Run `pnpm pay:confirm` to list the waiting payments, then `pnpm pay:confirm <paymentId>`. It sends the `payment.captured` webhook Razorpay would send, signed with your own test webhook secret, to the API on your laptop (`apps/api/src/cli/pay-confirm.ts`, `laptop-webhook.ts`). The API checks it like any other, so the rule holds: only a verified webhook marks a payment paid. It refuses to run outside development, with live keys or with a database that is not the dev server's, and never talks to Razorpay.
