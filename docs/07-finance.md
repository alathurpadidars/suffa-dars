# 07 · Finance, Payments, Profit and Expense

> ⚠️ This document is a **planning draft, not legal or tax advice**. Every item marked ⚖️ must be confirmed by a Chartered Accountant before launch.

## 1. Principles

1. **Transparent:** every rupee in and out is recorded in the platform and visible to the Finance Committee.
2. **Two-person rule:** whoever records an expense cannot approve it.
3. **Fees and donations are separate** heads and (ideally) separate bank accounts.
4. **No student turned away for money:** need-based free seats and sponsor-a-student.
5. **Surplus is reinvested** in SUFFA and ADSA's educational work (🟡 A8).

## 2. Legal entity and Razorpay (blocker)

Razorpay needs a **KYC-verified business** with PAN, bank account, and a live website showing **Terms, Privacy Policy, Refund & Cancellation Policy and Contact details** before it activates international payments.

| Question | Why it matters |
|---|---|
| Who is the merchant: ADSA (if registered), Alathurpadi Dars' trust/society, or another registered body? (Q3) | Razorpay account and bank settlement go to that entity |
| ⚖️ Is that entity an **NGO / trust / society**? | Razorpay's FAQ says **NGOs cannot use the international payments feature** for compliance reasons. Students abroad pay by international card, so this needs a solution (e.g. collect *fees for a service* through an entity that is eligible, or ask Razorpay what applies to educational trusts) |
| ⚖️ Will we accept **donations from foreign citizens** (sponsor-a-student)? | Donations from foreign sources to an NGO may require **FCRA** registration. Donations from Indian citizens living abroad are treated differently. Get advice before opening donations to abroad |
| ⚖️ **GST**: is registration needed? | Year-1 fee income is likely below the ₹20 lakh services threshold, and education services have special rules — a CA must confirm, including for students abroad |
| ⚖️ **Income tax** (12A/80G) | Matters if donations are accepted |

**Action now:** start Razorpay sign-up and KYC in the week of 14 Dec 2026, because approval of international payments depends on banking partners and can take time. If international approval is late, launch with Indian methods (UPI, cards, netbanking) and switch international on when approved.

## 3. Pricing model

> 🟡 **Assumptions** (Q2, K1, K2): numbers below are placeholders for discussion.

| Product | Price idea | Notes |
|---|---|---|
| Dars track — men, 1 year | ₹ **1,699** for the full year, or ₹899 every 6 months, or ₹500 every 3 months (D-04; the same whatever subjects are chosen) | Fiqh and Tasawwuf (D-02), notes, doubts, exam, certificate |
| Dars track — women, per course | Same prices as the men's course (D-04) | Two years; year 2 is paid in its own plan when it starts |
| Students abroad | Same INR price (simple) **or** a slightly higher "abroad" price to subsidise free seats | 🟡 decide in K1 |
| Free courses / series | ₹0 | Marketing + service to the community |
| Free seats | ₹0 on approval | Need-based; max 10% of batch, or sponsored |
| Sponsor-a-student | Donation = one seat price | Phase 3, after legal check |
| Coupons | Early-bird, family (2nd member −20%), alumni | |

**Payment options at checkout (Razorpay):** UPI, Indian cards, netbanking, wallets, **international Visa/Mastercard** (after approval). Instalments implemented as separate orders on a schedule (phase 2).

## 4. Payment flow

```mermaid
sequenceDiagram
  participant S as Student (web)
  participant API as SUFFA API
  participant RZ as Razorpay
  participant WK as Worker
  S->>API: POST /v1/enrolments/{batch}/checkout (idempotency key)
  API->>API: validate gender rule, seats, coupon → price
  API->>RZ: Create order (amount in paise, receipt id, notes: enrolment id)
  RZ-->>API: order_id
  API-->>S: order_id + key_id
  S->>RZ: Razorpay Checkout (UPI / card / …)
  RZ-->>S: payment_id + signature
  S->>API: POST /v1/payments/verify (shows "processing…")
  RZ->>API: Webhook payment.captured (signed)
  API->>API: verify webhook signature, dedupe by event id
  API->>API: payments.captured → event → enrolment ACTIVE
  API->>WK: queue: receipt PDF + welcome email + push
  WK-->>S: Email with receipt, app shows course
```

**Rules for developers**

- **Never trust the browser.** Enrolment activates only after a **verified webhook** (or verified server-side fetch of the payment).
- Verify the `X-Razorpay-Signature` with the webhook secret; reject anything else.
- Store every webhook in `webhook_events` with unique `event_id` → handling is idempotent.
- Amounts are integers in paise. No floats anywhere in money code.
- Daily **reconciliation job**: fetch payments and settlements from Razorpay, compare with our ledger, alert on mismatch.
- Refunds go through Razorpay's refund API, only after approval in the admin console.

## 5. Gateway costs

Razorpay's advertised standard pricing is around **2% for domestic** payments and **up to 3% for international cards**, plus **18% GST on the fee**. Some methods and negotiated plans differ; check the Razorpay dashboard for the account's actual rates.

| Plan paid by | UPI / Indian card: approx. fee + GST | International card: approx. fee + GST | Net, UPI |
|---|---|---|---|
| ₹1,699 full year | ~₹40 | ~₹60 + FX difference | ~₹1,659 |
| ₹899 every 6 months | ~₹21 | ~₹32 + FX difference | ~₹878 |
| ₹500 every 3 months | ~₹12 | ~₹18 + FX difference | ~₹488 |

> Worked out from the standard rates above (about 2% + 18% GST, and up to 3% + 18% GST), not the account's real rates. `TODO(lead, K1): confirm the rates on the Razorpay dashboard and the accountant's tax advice.`

## 6. Expense heads

| Code | Head | Examples | Approver |
|---|---|---|---|
| `HONORARIUM` | Teacher honorarium | Per class, special lectures, exam evaluation | Treasurer |
| `MEDIA` | Media production | Mics, lights, camera, editing software, studio | Treasurer |
| `TECH` | Technology | Hosting, video delivery, domain, email, app store fees, licences | Technical lead + Treasurer |
| `MARKETING` | Marketing | Ads, posters, launch event | Executive |
| `STAFF` | Staff / stipends | Support desk stipend, coordinator stipend | Executive |
| `EVENTS` | Events | Convocation, alumni meet | Executive |
| `GATEWAY` | Payment gateway fees | Auto-recorded from Razorpay | — (automatic) |
| `MISC` | Miscellaneous | Printing, courier | Treasurer |

## 7. Year-1 budget (draft)

> ⏳ **Not yet redone for the D-04 plans:** the budget and break-even below still use ₹1,500 a year and the earlier hosts. `TODO(lead, K1): redo with the plans in section 5 and the accountant's advice.`

> 🟡 **Assumptions** (Q7, O2): 300 students, recorded-first, volunteer developers. Updated 11 Dec 2026 for Cloudflare Stream ([ADR 0011](decisions/0011-cloudflare-stream.md)) and Firebase SMS OTP ([ADR 0012](decisions/0012-firebase-phone-otp.md)). ₹83.5 per US dollar.

| Head | Item | Calculation | Amount (₹) |
|---|---|---|---|
| TECH | Hosting in production (web, API, DB); development is local and free | ₹6,000 × 12 | 72,000 |
| TECH | Video delivery + storage (Cloudflare Stream, production) | 525,000 min delivered ($525) + 6,000 min stored ($360) ≈ $885 | 74,000 |
| TECH | Cloudflare Stream development account | 1,000 min stored, $5 × 12 | 5,000 |
| TECH | S3, email, misc. SaaS | | 6,000 |
| TECH | OTP messages: Firebase SMS + WhatsApp authentication | ~4,000 billable SMS a year × ~$0.11 blended (India $0.07, Gulf $0.04–0.23) ≈ $450, plus WhatsApp ≈ ₹8,000 | 45,000 |
| TECH | Domain + DNS | | 1,500 |
| TECH | LiveKit Cloud for in-app live classes (from P2) | ~$60 × 12 | 60,000 |
| TECH | Apple developer ($99/yr) + Google Play (one-time $25) | | 10,500 |
| MEDIA | Studio kit (one-time): phone/camera, 2 lapel mics, lights, tripod, backdrop | | 60,000 |
| HONORARIUM | Recorded classes | ₹500 × 130 classes | 65,000 |
| HONORARIUM | Live doubt sessions | ₹500 × 24 | 12,000 |
| MARKETING | Launch campaign + design | | 30,000 |
| STAFF | Support stipend | ₹2,000 × 12 | 24,000 |
| GATEWAY | Razorpay fees | ~2.5% of ₹4.5 L | 11,250 |
| MISC | Contingency 10% | | 48,000 |
| **Total** | | | **≈ ₹5.24 lakh** |

> Year-1 tracks share the same three subjects for men and women. If one set of recordings serves both tracks (C15), honorarium and media costs drop significantly.

## 8. Break-even and surplus

**Break-even students = total yearly cost ÷ net fee per student.**

| Fee (₹/year) | Net after ~2.5% fees | Students needed for ₹5.24 L | Surplus at 300 students | Surplus at 600 students |
|---|---|---|---|---|
| 1,000 | 975 | 538 | −₹2.32 L | +₹0.61 L |
| 1,500 | 1,463 | 359 | −₹0.86 L | +₹3.53 L |
| 2,500 | 2,438 | 216 | +₹2.07 L | +₹9.38 L |

Variable costs rise with students, so recompute at each scale. With Cloudflare Stream, video costs about **₹150 per active student per year** (≈ 1,750 minutes watched), and each SMS code costs ₹3–19 depending on the country. The SMS estimate assumes 90-day sessions and that most students use WhatsApp, email or Google to sign in; if every sign-in used SMS it could be several times higher. The **finance dashboard** shows this live.

**Surplus policy (proposal):** 40% reserve for next year's operations, 30% scholarships/free seats, 20% platform development, 10% ADSA educational activities. 🟡 Executive to decide.

## 9. Reports (finance module, phase 3)

| Report | Frequency | Audience |
|---|---|---|
| Collections by batch, method, country | Weekly | Finance, Executive |
| Expenses vs budget by head | Monthly | Finance Committee |
| Razorpay reconciliation (payments, fees, settlements, refunds) | Daily (auto), monthly summary | Treasurer |
| Surplus/deficit per batch | Per term | Executive |
| Teacher honorarium statement | Monthly | Each teacher, Treasurer |
| Scholarships and sponsorships | Per term | Executive, sponsors |
| Annual statement | Yearly | CA, General Body |

Exports: CSV for the CA, PDF for meetings.

## 10. Controls checklist

- [ ] Razorpay account owned by the entity, not a person; 2 admins with 2FA.
- [ ] Webhook secret and API keys stored only in the hosting provider's secret store and the ADSA password manager.
- [ ] Refunds need a second approver.
- [ ] Expenses need a bill/receipt upload.
- [ ] Monthly reconciliation signed off by Treasurer.
- [ ] Annual audit by CA.
