import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The policy texts live in design/content, one source for the website and the app
// (design/README.md). They are read when the page is built, so the page stays static.
// Next.js and the tests both run with apps/web as the working folder.

const CONTENT = join(process.cwd(), '..', '..', 'design', 'content');

/**
 * The privacy policy text, as written for SUFFA. Still a DRAFT: it has blanks to fill in
 * and needs a lawyer's review before launch (design/README.md, open questions L2 and L3).
 * TODO(lead): approve it; then set PRIVACY_POLICY_APPROVED in lib/site/legal.ts.
 */
export function readPrivacyPolicy(): string {
  return readFileSync(join(CONTENT, 'privacy-policy.txt'), 'utf8');
}
