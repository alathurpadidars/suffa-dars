import type { ConsentPolicy } from './schemas';

/**
 * The versions of each policy a student may agree to: the "Effective date"
 * printed on the policy. A version not listed here is refused, so a student
 * can only agree to a policy we actually published.
 *
 * TODO(lead): the privacy policy still says "Effective Date: [Date of
 * Publication]" (design/content/privacy-policy.txt). 2026-12-21 is a stand-in
 * (the day the policies are due, #20): put the real date here when it is
 * published, and keep the older dates in the list.
 */
export const POLICY_VERSIONS: Record<ConsentPolicy, readonly string[]> = {
  privacy_policy: ['2026-12-21'],
};
