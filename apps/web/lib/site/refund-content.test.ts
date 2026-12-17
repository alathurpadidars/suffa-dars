import { messages } from '@suffa/i18n';
import { describe, expect, it } from 'vitest';

// The refund page must state no refund rule until SUFFA approves one (TODO(lead) in
// app/[locale]/(public)/refund/page.tsx). These checks keep unconfirmed rules out of its
// text in both languages.

describe('refund page text', () => {
  for (const locale of ['en', 'ml'] as const) {
    const refund = messages[locale].site.refund;
    const text = Object.values(refund).join(' ').toLowerCase();

    it(`(${locale}) says the policy is not published yet`, () => {
      expect(refund.pendingTitle.length).toBeGreaterThan(0);
      expect(refund.pendingBody.length).toBeGreaterThan(0);
    });

    it(`(${locale}) states no refund period, lesson limit, amount or eligibility rule`, () => {
      expect(text).not.toMatch(/\d/);
      expect(text).not.toMatch(/\bdays?\b|\bweeks?\b|\blessons?\b|eligib|full refund|₹|%/);
    });
  }
});
