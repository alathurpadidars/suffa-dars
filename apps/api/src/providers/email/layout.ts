import type { EmailMessage } from './types';

/**
 * The look of every SUFFA email: short paragraphs, an optional highlighted
 * line (a code, an amount), and a footer. Text comes from packages/i18n, never
 * hard-coded; this only escapes it and lays it out, in HTML and plain text.
 */
export type EmailContent = {
  paragraphs: readonly string[];
  /** Shown large, after the first paragraph: a sign-in code or an amount. */
  highlight?: string;
  footer: string;
};

const escapeHtml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export function renderEmail({
  paragraphs,
  highlight,
  footer,
}: EmailContent): Pick<EmailMessage, 'html' | 'text'> {
  const [first = '', ...rest] = paragraphs;
  const p = (text: string) => `<p style="margin:0 0 16px">${escapeHtml(text)}</p>`;
  const html = [
    '<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#1f2933;max-width:480px">',
    p(first),
    highlight === undefined
      ? ''
      : `<p style="margin:0 0 16px;font-size:28px;font-weight:bold;letter-spacing:4px">${escapeHtml(highlight)}</p>`,
    ...rest.map(p),
    `<p style="margin:24px 0 0;font-size:13px;color:#52606d">${escapeHtml(footer)}</p>`,
    '</div>',
  ].join('');
  const text = [first, highlight, ...rest, '--', footer]
    .filter((line) => line !== undefined)
    .join('\n\n');
  return { html, text };
}
