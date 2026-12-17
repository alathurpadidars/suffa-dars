import { describe, expect, it } from 'vitest';
import { locales, messages } from './index';

function keysOf(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('message catalogues', () => {
  const english = keysOf(messages.en).sort();

  it.each(locales)('%s has exactly the English keys', (locale) => {
    expect(keysOf(messages[locale]).sort()).toEqual(english);
  });

  it.each(locales)('%s has no empty strings', (locale) => {
    const empty = keysOf(messages[locale]).filter((key) => {
      const value = key.split('.').reduce<unknown>((node, part) => {
        return (node as Record<string, unknown>)[part];
      }, messages[locale]);
      return typeof value !== 'string' || value.trim() === '';
    });
    expect(empty).toEqual([]);
  });
});
