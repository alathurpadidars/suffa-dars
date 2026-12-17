import type { Metadata } from 'next';

// Whether a policy page may present its text as SUFFA's approved policy. Each policy needs
// the lead's approval and a lawyer's review (design/README.md; docs/00-open-questions.md
// L2, L3; Razorpay asks for privacy and refund policies on the site).

/**
 * TODO(lead): set to true only after the blanks in design/content/privacy-policy.txt are
 * filled in and a lawyer has reviewed it. Even then the page stays a draft while any
 * "[…]" blank is left (see policyStatus).
 */
export const PRIVACY_POLICY_APPROVED = false;

/**
 * TODO(lead): there is no refund policy text yet. When SUFFA approves one, add it as
 * design/content/refund-policy.txt, show it on the refund page, then set this to true.
 */
export const REFUND_POLICY_APPROVED = false;

/**
 * - "pending": there is no text to show yet.
 * - "draft": there is text, but it is not approved or still has "[…]" blanks.
 * - "approved": approved by SUFFA and complete.
 */
export type PolicyStatus = 'pending' | 'draft' | 'approved';

/**
 * A policy is approved only when SUFFA says so AND its text has no blanks left, so
 * setting the flag too early can never show an unfinished text as the approved policy.
 */
export function policyStatus(policy: {
  approved: boolean;
  /** The text's blanks; null when there is no text at all. */
  placeholders: readonly string[] | null;
}): PolicyStatus {
  if (policy.placeholders === null) return 'pending';
  if (!policy.approved || policy.placeholders.length > 0) return 'draft';
  return 'approved';
}

/** Search engines must not list a policy that is not approved: they could show it as SUFFA's. */
export function policyRobots(status: PolicyStatus): Pick<Metadata, 'robots'> {
  return status === 'approved' ? {} : { robots: { index: false, follow: true } };
}
