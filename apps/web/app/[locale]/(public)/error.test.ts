import { createElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';

// The website's error page (error.tsx): shown when a page fails while it is being shown.
// Rendered with the real en and ml messages.

vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));

const { default: SiteError } = await import('./error');

const secret = new Error('connect ECONNREFUSED 10.0.0.5:5432 password=hunter2');

/** The first element in the tree, the component's own output included, that `test` picks. */
function find(node: ReactNode, test: (element: ReactElement) => boolean): ReactElement | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = find(child, test);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement(node)) return null;
  if (test(node)) return node;
  const props = node.props as { children?: ReactNode };
  if (typeof node.type === 'function' && !props.children) return null;
  return find(props.children, test);
}

/** Renders the error page inside the messages provider and hands back what it returned. */
function Capture({ retry, onRender }: { retry: () => void; onRender: (tree: ReactNode) => void }) {
  const tree = SiteError({ error: secret, retry });
  onRender(tree);
  return tree;
}

describe('the website error page', () => {
  it('says something went wrong in the page hero, with two ways on', () => {
    const { html, text } = renderWithIntl(
      createElement(SiteError, { error: secret, retry: () => {} }),
    );
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>Something went wrong<\/h1>/);
    expect(text).toContain('This page could not be shown. Please try again in a moment.');
    expect(html).toMatch(/<button type="button" class="[^"]*bg-white[^"]*">Try again<\/button>/);
    expect(html).toMatch(/<a href="\/" class="[^"]*">Go to the home page<\/a>/);
  });

  it('never shows what went wrong', () => {
    const { text } = renderWithIntl(createElement(SiteError, { error: secret, retry: () => {} }));
    expect(text).not.toMatch(/ECONNREFUSED|10\.0\.0\.5|password|hunter2|Error/);
  });

  it('tries the page again with the button', () => {
    const retry = vi.fn();
    // Keep what the page returns while it renders, then press its button.
    let tree: ReactNode = null;
    renderWithIntl(
      createElement(Capture, {
        retry,
        onRender: (output) => {
          tree = output;
        },
      }),
    );
    const button = find(tree, (element) => element.type === 'button');
    if (!button) throw new Error('no button');
    (button.props as { onClick: () => void }).onClick();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('renders with the ml messages file', () => {
    const { html } = renderWithIntl(
      createElement(SiteError, { error: secret, retry: () => {} }),
      'ml',
    );
    expect(html).toContain('<h1 id="');
    expect(html).toContain('<button type="button"');
  });
});
