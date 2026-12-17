import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { messages } from '@suffa/i18n';
import { describe, expect, it } from 'vitest';
import {
  DESTINATIONS,
  type Destination,
  type DestinationKey,
  destinationHref,
  feesHref,
  isCurrentLink,
  isMoreCurrent,
  MAIN_NAV,
  MORE_NAV,
  startsWithHero,
} from './navigation';

const webRoot = new URL('../../', import.meta.url);
const publicPages = new URL('app/[locale]/(public)/', webRoot);
const prototypeApp = new URL('../../design/prototypes/website/src/app.js', webRoot);

describe('startsWithHero', () => {
  it('is true for the home page and the rebuilt pages', () => {
    expect(startsWithHero('/')).toBe(true);
    expect(startsWithHero('/about')).toBe(true);
    expect(startsWithHero('/help')).toBe(true);
    expect(startsWithHero('/privacy')).toBe(true);
    expect(startsWithHero('/refund')).toBe(true);
    expect(startsWithHero('/courses/men')).toBe(true);
    expect(startsWithHero('/courses/women')).toBe(true);
    expect(startsWithHero('/courses')).toBe(true);
    expect(startsWithHero('/fees')).toBe(true);
    expect(startsWithHero('/courses/tahseen')).toBe(true);
    expect(startsWithHero('/courses/qasas')).toBe(true);
    expect(startsWithHero('/courses/no-such-course')).toBe(true);
  });

  it('is false for pages that still have the old intro band', () => {
    expect(startsWithHero('/free-classes')).toBe(false);
    expect(startsWithHero('/courses/men/more')).toBe(false);
    expect(startsWithHero('/about/more')).toBe(false);
  });
});

describe('isCurrentLink', () => {
  it('marks the page itself and the pages under it', () => {
    expect(isCurrentLink('/about', '/about')).toBe(true);
    expect(isCurrentLink('/courses', '/courses')).toBe(true);
    expect(isCurrentLink('/courses/men', '/courses')).toBe(true);
  });

  it('marks Home on the home page only', () => {
    expect(isCurrentLink('/', '/')).toBe(true);
    expect(isCurrentLink('/about', '/')).toBe(false);
    expect(isCurrentLink('/courses/men', '/')).toBe(false);
  });

  it('does not mark a page that only starts with the same letters', () => {
    expect(isCurrentLink('/courses-old', '/courses')).toBe(false);
    expect(isCurrentLink('/', '/about')).toBe(false);
  });

  it('never marks links to a section of the home page', () => {
    expect(isCurrentLink('/', '/#fees')).toBe(false);
    expect(isCurrentLink('/', '/#schedule')).toBe(false);
  });
});

describe('isMoreCurrent', () => {
  it('marks the More button on its pages', () => {
    expect(isMoreCurrent('/about')).toBe(true);
    expect(isMoreCurrent('/help')).toBe(true);
    expect(isMoreCurrent('/privacy')).toBe(true);
    expect(isMoreCurrent('/fees')).toBe(true);
  });

  it('does not mark it elsewhere', () => {
    expect(isMoreCurrent('/')).toBe(false);
    expect(isMoreCurrent('/courses')).toBe(false);
    expect(isMoreCurrent('/refund')).toBe(false);
  });
});

/** The [hash, label] pairs of one array in the prototype's app.js, such as NAV or MORE. */
function prototypeLinks(name: 'NAV' | 'MORE'): [string, string][] {
  const source = readFileSync(prototypeApp, 'utf8');
  const array = source.match(new RegExp(`const ${name}=\\[(.*?)\\];`))?.[1] ?? '';
  return [...array.matchAll(/\['([a-z]+)','([^']+)'/g)].map((match) => [
    match[1] as string,
    match[2] as string,
  ]);
}

const navLabels = messages.en.site.nav as Record<string, unknown>;
const labelKey: Partial<Record<DestinationKey, string>> = {
  about: 'aboutSuffa',
  help: 'helpSupport',
};

describe('the header follows the finalized prototype', () => {
  it('has Home, Courses and Ask a doubt, with the same words', () => {
    const prototype = prototypeLinks('NAV');
    expect(prototype.map(([hash]) => hash)).toEqual([...MAIN_NAV]);
    for (const [hash, label] of prototype) {
      const key = labelKey[hash as DestinationKey] ?? hash;
      expect(navLabels[key]).toBe(label);
    }
  });

  it('has the same More menu, in the same order and words', () => {
    const prototype = prototypeLinks('MORE');
    expect(prototype.map(([hash]) => hash)).toEqual([...MORE_NAV]);
    for (const [hash, label] of prototype) {
      const key = labelKey[hash as DestinationKey] ?? hash;
      expect(navLabels[key]).toBe(label);
    }
  });
});

describe('DESTINATIONS', () => {
  const entries = Object.entries(DESTINATIONS) as [DestinationKey, Destination][];
  const homeSource = readdirSync(new URL('components/home/', webRoot))
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => readFileSync(new URL(`components/home/${file}`, webRoot), 'utf8'))
    .join('\n');

  it('links every built page to a page that exists', () => {
    for (const [, destination] of entries) {
      if (destination.kind !== 'page') continue;
      const folder = destination.href === '/' ? '' : `${destination.href.slice(1)}/`;
      expect(existsSync(new URL(`${folder}page.tsx`, publicPages)), destination.href).toBe(true);
    }
  });

  it('links every stand-in to a section the home page has', () => {
    for (const [, destination] of entries) {
      if (destination.kind !== 'section') continue;
      const id = destination.href.split('#')[1];
      expect(homeSource, destination.href).toContain(`<section id="${id}"`);
    }
  });

  it('says what each page that is not built still waits for', () => {
    for (const [, destination] of entries) {
      if (destination.kind === 'page') continue;
      expect(destination.waitsFor.length).toBeGreaterThan(20);
    }
  });

  it('gives no link for Ask a doubt until its page exists', () => {
    expect(DESTINATIONS.doubts.kind).toBe('unavailable');
    expect(destinationHref('doubts')).toBeNull();
    expect(existsSync(new URL('doubts/page.tsx', publicPages))).toBe(false);
  });

  it('gives the link of every other destination', () => {
    expect(destinationHref('home')).toBe('/');
    expect(destinationHref('fees')).toBe('/fees');
  });

  it('opens the Fees page at one course, with the code escaped', () => {
    expect(feesHref()).toBe('/fees');
    expect(feesHref('women')).toBe('/fees?course=women');
    expect(feesHref('a b&c')).toBe('/fees?course=a+b%26c');
  });
});
