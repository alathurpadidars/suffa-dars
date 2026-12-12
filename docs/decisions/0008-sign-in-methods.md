# 0008 · Sign-in methods at launch

- **Status:** Accepted. The sign-in methods stand; the SMS provider choice (DLT, MSG91, Twilio) is **superseded by [0012](0012-firebase-phone-otp.md)**
- **Date:** 2026-12-11 (1448-07-02)
- **Deciders:** SUFFA Online (project lead)
- **Related:** B4, ADR 0005

## Context
Students are Malayalis in India, the Gulf and elsewhere; almost all use WhatsApp, many have both an Indian and a foreign number. The project lead decided that **phone OTP and WhatsApp OTP are a must at launch, and cost is not an issue**.

## Decision
At launch (phase 1) students can sign in with:
1. **WhatsApp OTP** (default) — WhatsApp Business Platform authentication template with copy-code button.
2. **SMS OTP** — India via a DLT-registered sender (e.g. MSG91); other countries via an international route (e.g. Twilio Verify). Automatic fallback when WhatsApp delivery fails.
3. **Email OTP** and **Google sign-in**.
No passwords. Staff additionally use TOTP 2FA.

## Consequences
- **Setup tasks start immediately** (they need the legal entity's documents and take days to weeks):
  - Meta Business verification + WhatsApp Business Account + approved authentication template.
  - TRAI **DLT** registration in India: entity, sender ID (header), OTP content template.
  - SMS provider accounts for India and international, with spend limits.
- OTP sending is a small module (`auth/otp-sender`) with provider adapters, so providers can be swapped.
- Abuse controls are mandatory: per-number and per-IP rate limits, country allow-list, spend alerts.
- Running cost added to the budget (≈ ₹30,000/year estimate, see [07-finance](../07-finance.md)).
