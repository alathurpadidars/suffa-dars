import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { parsePolicy } from '@/lib/site/policy';
import { readPrivacyPolicy } from '@/lib/site/policy.server';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { PolicyBlocks, PolicyText } from './policy-document';

const policy = parsePolicy(readPrivacyPolicy());
const page = renderWithIntl(createElement(PolicyBlocks, { blocks: policy.blocks }));

describe('PolicyBlocks with the privacy policy draft', () => {
  it('gives each of the 15 sections a level-2 heading, in order', () => {
    const headings = [...page.html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
      (m[1] ?? '').replace(/<[^>]+>/g, ''),
    );
    expect(headings).toHaveLength(15);
    expect(headings[0]).toBe('1. Introduction');
    expect(headings[14]).toBe('15. Contact Information');
  });

  it('shows the providers as a real table, with column and row headers', () => {
    expect(page.html.match(/<table/g)).toHaveLength(1);
    expect(page.html).toContain('<th scope="col"');
    expect(page.html.match(/<th scope="row"/g)?.length).toBe(8);
    expect(page.text).toContain('Razorpay');
  });

  it('keeps the postal address together', () => {
    expect(page.html).toMatch(/<address[^>]*>[\s\S]*Alathurpadi Dars Students Association/);
  });

  it('highlights every blank, and says so to screen readers', () => {
    expect(page.html.match(/<mark/g)?.length).toBe(3);
    expect(page.text).toContain('To be filled in: [Name]');
    expect(page.text).toContain('To be filled in: [Official Privacy Email]');
    expect(page.text).toContain('To be filled in: [Official Support Number]');
  });

  it('shows the effective date as a blank until it is published', () => {
    const { html } = renderWithIntl(createElement(PolicyText, { text: policy.effective }));
    expect(html).toContain('[Date of Publication]</mark>');
  });
});
