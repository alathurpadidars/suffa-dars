import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from './render-with-intl';

describe('renderWithIntl', () => {
  it('gives the HTML and the text without tags, spaces collapsed', () => {
    const { html, text } = renderWithIntl(
      createElement('p', { title: 'a > b' }, 'Hello ', createElement('b', null, 'there'), '  !'),
    );
    expect(html).toBe('<p title="a &gt; b">Hello <b>there</b>  !</p>');
    expect(text).toBe('Hello there !');
  });
});
