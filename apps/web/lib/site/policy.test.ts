import { describe, expect, it } from 'vitest';
import { parsePolicy, splitPlaceholders } from './policy';
import { readPrivacyPolicy } from './policy.server';

describe('splitPlaceholders', () => {
  it('separates "[…]" blanks from plain text', () => {
    expect(splitPlaceholders('Email: [Official Privacy Email]')).toEqual([
      { text: 'Email: ', placeholder: false },
      { text: '[Official Privacy Email]', placeholder: true },
    ]);
  });

  it('keeps a line without blanks as one run, and an empty line as none', () => {
    expect(splitPlaceholders('Plain text.')).toEqual([{ text: 'Plain text.', placeholder: false }]);
    expect(splitPlaceholders('')).toEqual([]);
  });
});

describe('parsePolicy', () => {
  // A made-up sample in the file's format; not policy text.
  const sample = [
    'Sample — Policy',
    'Effective Date: [Date]',
    '## 1. First',
    'A paragraph.',
    '- One',
    '- Two [Blank]',
    '| Who | Why',
    '| A | B',
    '| C | D',
    '> Line 1',
    '> Line 2',
    '',
    '## 2. Second',
    'Name: [Name]',
  ].join('\r\n');

  it('reads the title and the effective date', () => {
    const doc = parsePolicy(sample);
    expect(doc.title).toBe('Sample — Policy');
    expect(doc.effective.map((run) => run.text).join('')).toBe('Effective Date: [Date]');
  });

  it('groups list items, table rows and address lines, and skips empty lines', () => {
    const kinds = parsePolicy(sample).blocks.map((block) => block.kind);
    expect(kinds).toEqual([
      'heading',
      'paragraph',
      'list',
      'table',
      'address',
      'heading',
      'paragraph',
    ]);
    const doc = parsePolicy(sample);
    const list = doc.blocks[2];
    const table = doc.blocks[3];
    const address = doc.blocks[4];
    expect(list?.kind === 'list' && list.items.length).toBe(2);
    expect(table?.kind === 'table' && table.head.map((cell) => cell[0]?.text)).toEqual([
      'Who',
      'Why',
    ]);
    expect(table?.kind === 'table' && table.rows.length).toBe(2);
    expect(address?.kind === 'address' && address.lines.length).toBe(2);
  });

  it('lists every blank once, in order', () => {
    expect(parsePolicy(sample).placeholders).toEqual(['[Date]', '[Blank]', '[Name]']);
  });
});

describe('the privacy policy draft in design/content', () => {
  const doc = parsePolicy(readPrivacyPolicy());

  it('has its title, 15 sections and the providers table', () => {
    expect(doc.title).toBe('SUFFA Online Dars — Privacy Policy');
    expect(doc.blocks.filter((block) => block.kind === 'heading')).toHaveLength(15);
    expect(doc.blocks.filter((block) => block.kind === 'table')).toHaveLength(1);
  });

  it('still has the blanks SUFFA must fill in before it can be approved', () => {
    expect(doc.placeholders).toEqual([
      '[Date of Publication]',
      '[Name]',
      '[Official Privacy Email]',
      '[Official Support Number]',
    ]);
  });
});
