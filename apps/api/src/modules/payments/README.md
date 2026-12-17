# Module: payments

Paying for an enrolment on the website with Razorpay. Words: [glossary](../../../../../docs/glossary.md). Rules: [docs/07-finance.md](../../../../../docs/07-finance.md) §4, `AGENTS.md` rules 4 (paise) and 5 (webhooks). Contract: `Payment`, `StartPaymentResponse`, `CheckoutResultRequest` in [`packages/contracts/src/admissions.ts`](../../../../../packages/contracts/src/admissions.ts).

|                 |                                                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Owner**       | Lane 2, sign-in and payments (Muhammed Navar). TODO(lead): name the backup owner                                  |
| **Tables**      | `payments`, `payment_events`, `receipt_counters` (`packages/db/src/schema/payments.ts`)                           |
| **Uses**        | `app.razorpay` (`src/providers/razorpay`); `getEnrolmentToPay()` from enrolments; `getCourseFacts()` from courses |
| **Events sent** | None yet. The receipt and welcome emails (#33) add `payment.confirmed`                                            |
| **Permissions** | None for a student's own payments. Staff lists (#34): `payment.view`                                              |

## Endpoints

| Method and path                                 | Answer                                                                                                                                                                                                                                                   |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /v1/me/enrolments/{enrolmentId}/payments` | `StartPaymentResponse`: a pending payment and the Razorpay order for Checkout, 201; the same order again while it waits, 200. 404 `ENROLMENT_NOT_FOUND`; 409 `PAYMENT_NOT_DUE`, `PLAN_RETIRED`; 502 `PAYMENT_PROVIDER_FAILED`; 503 `PAYMENTS_NOT_SET_UP` |
| `GET /v1/me/payments`                           | `ListPaymentsResponse`: my payments, newest first                                                                                                                                                                                                        |
| `GET /v1/me/payments/{paymentId}`               | `Payment`; the result page asks again every few seconds while it is `pending`. 404 `PAYMENT_NOT_FOUND`                                                                                                                                                   |
| `POST /v1/me/payments/{paymentId}/checkout`     | `CheckoutResultRequest` (what Checkout hands the website) → `Payment`, still `pending`. 400 `CHECKOUT_SIGNATURE_BAD`                                                                                                                                     |

The student's endpoints are `no-store`.

## Rules

- **Only Razorpay's webhook will make a payment paid** and the enrolment active (`AGENTS.md` rule 5). The webhook comes in the next pull request (part 2 of #31); until then every payment stays `pending`. Checkout's answer is checked, but changes nothing: the website shows "Do not pay again" until the payment turns `paid`.
- **The amount** is the plan's price in the database, in paise, when the payment starts. Never a number from the browser.
- **One order at a time:** while a payment waits, starting again hands back the same Razorpay order, so a student can't pay twice for two orders.
- **Razorpay failing** undoes the new payment (one transaction): nothing is left behind, and the student may try again (502 `PAYMENT_PROVIDER_FAILED`).
- **Test keys only:** `RAZORPAY_KEY_ID` must start with `rzp_test_` (`src/env.ts`). Without the three `RAZORPAY_*` settings the API starts, and paying answers 503.
- **The tables** `payment_events` and `receipt_counters` are made here, so this issue has one migration; the webhook uses them.

## Not here yet

- The webhook that confirms a payment, with receipt numbers (part 2 of #31).
- Renewals (paying again before the paid months end) and refunds (`payment.refund`, finance approval).
- A payment record for enrol by hand (#32 writes the reason to the audit log only).
- The daily reconciliation with Razorpay (docs/07-finance.md §4) and marking old pending payments as failed.

## Try it on your laptop

1. In the Razorpay dashboard, switch to **Test mode** and make a key (TODO(lead): the ADSA Razorpay account, issue #20). Put the three `RAZORPAY_*` lines in your `.env` (never in chat or issues).
2. Start a payment from the API's `/docs` page; Checkout itself comes with the website screen (Ramshad).
