import { describe, expect, it } from 'vitest';
import {
  PRIVACY_POLICY_APPROVED,
  policyRobots,
  policyStatus,
  REFUND_POLICY_APPROVED,
} from './legal';
import { parsePolicy } from './policy';
import { readPrivacyPolicy } from './policy.server';

describe('policyStatus', () => {
  it('is "pending" when there is no text, whatever the flag says', () => {
    expect(policyStatus({ approved: false, placeholders: null })).toBe('pending');
    expect(policyStatus({ approved: true, placeholders: null })).toBe('pending');
  });

  it('is "draft" until SUFFA approves the text', () => {
    expect(policyStatus({ approved: false, placeholders: [] })).toBe('draft');
  });

  it('stays "draft" while a blank is left, even if the flag is set too early', () => {
    expect(policyStatus({ approved: true, placeholders: ['[Name]'] })).toBe('draft');
  });

  it('is "approved" only when approved and complete', () => {
    expect(policyStatus({ approved: true, placeholders: [] })).toBe('approved');
  });
});

describe('policyRobots', () => {
  it('keeps drafts and pending policies out of search engines', () => {
    expect(policyRobots('pending')).toEqual({ robots: { index: false, follow: true } });
    expect(policyRobots('draft')).toEqual({ robots: { index: false, follow: true } });
    expect(policyRobots('approved')).toEqual({});
  });
});

describe('the policies today', () => {
  it('shows the privacy policy as a draft: not approved, and it still has blanks', () => {
    const { placeholders } = parsePolicy(readPrivacyPolicy());
    expect(PRIVACY_POLICY_APPROVED).toBe(false);
    expect(policyStatus({ approved: PRIVACY_POLICY_APPROVED, placeholders })).toBe('draft');
    // The same text would still be a draft if the flag were switched on now.
    expect(policyStatus({ approved: true, placeholders })).toBe('draft');
  });

  it('shows the refund policy as pending: there is no text yet', () => {
    expect(REFUND_POLICY_APPROVED).toBe(false);
    expect(policyStatus({ approved: REFUND_POLICY_APPROVED, placeholders: null })).toBe('pending');
  });
});
