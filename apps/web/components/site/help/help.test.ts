import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { FaqList } from '../faq-list';
import { ContactBox } from './contact-box';
import { FeedbackForm } from './feedback-form';

// TEST FIXTURES ONLY: made-up contact details (example.org, a 555 number) to check how the
// box would look once SUFFA gives the real ones (TODO(lead) in lib/site/support.ts).
const none = { whatsApp: null, email: null, hours: null };
const whatsApp = '+1 555 0100';
const email = 'help@example.org';

describe('FaqList', () => {
  it('shows the five questions, each opening its answer without a script', () => {
    const { html, text } = renderWithIntl(createElement(FaqList));
    expect(html.match(/<details/g)?.length).toBe(5);
    expect(html.match(/<summary/g)?.length).toBe(5);
    expect(text).toContain('Are there free courses?');
    expect(text).toContain('Payment is not open yet.');
  });

  it('claims nothing the decision log does not decide', () => {
    const { text } = renderWithIntl(createElement(FaqList));
    for (const claim of [
      /live (class|session)/i, // D-05: recorded classes only
      /four subjects|all 4/i, // D-02: two subjects per course
      /upi|card|net banking|receipt/i, // payment methods and receipts are not built
      /time zone|first 3 minutes|for life|ustad/i,
      /renew|tax|most chosen/i,
    ]) {
      expect(text).not.toMatch(claim);
    }
  });

  it('turns the plus without motion when the visitor asks for less motion', () => {
    const { html } = renderWithIntl(createElement(FaqList));
    expect(html).toContain('motion-reduce:transition-none');
  });
});

describe('ContactBox', () => {
  it('shows no contact button and no made-up details until SUFFA gives them', () => {
    const { html, text } = renderWithIntl(createElement(ContactBox));
    expect(text).toContain('Contact SUFFA');
    expect(text).toContain('SUFFA will add its contact details here soon.');
    expect(html).not.toContain('wa.me');
    expect(html).not.toContain('mailto:');
  });

  it('offers WhatsApp first, opening in a new tab safely, then email', () => {
    const { html, text } = renderWithIntl(
      createElement(ContactBox, { contact: { ...none, whatsApp, email } }),
    );
    expect(text).toContain('We reply on WhatsApp.');
    expect(html).toContain('href="https://wa.me/15550100"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(text).toContain('(opens in a new tab)');
    expect(html).toContain(`href="mailto:${email}"`);
    expect(html.indexOf('wa.me')).toBeLessThan(html.indexOf('mailto:'));
  });

  it('says SUFFA replies by email, with the office hours, when there is only an email', () => {
    const { text } = renderWithIntl(
      createElement(ContactBox, { contact: { ...none, email, hours: '9 to 5' } }),
    );
    expect(text).toContain('We reply by email during office hours: 9 to 5.');
  });

  it('points at the form when only the form can reach SUFFA', () => {
    const { text } = renderWithIntl(
      createElement(ContactBox, { contact: none, feedbackAvailable: true }),
    );
    expect(text).toContain('Send us a message with the form below.');
  });
});

describe('FeedbackForm', () => {
  it('has labelled fields but is switched off, and says why', () => {
    const { html, text } = renderWithIntl(createElement(FeedbackForm));
    expect(html).toContain('<fieldset disabled=""');
    expect(html).toContain('<label for="feedback-name"');
    expect(html).toContain('id="feedback-name"');
    expect(html).toContain('<label for="feedback-message"');
    expect(html).toContain('id="feedback-message"');
    expect(html).toContain('aria-describedby="feedback-off"');
    expect(text).toContain('Sending feedback opens soon.');
  });
});
