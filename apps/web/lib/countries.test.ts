import { describe, expect, it } from 'vitest';
import { formatPhone, toE164 } from './countries';

describe('toE164', () => {
  it('adds the dial code and drops spaces, dashes and a leading 0', () => {
    expect(toE164('IN', '0 98765-43210')).toBe('+919876543210');
    expect(toE164('AE', '050 123 4567')).toBe('+971501234567');
  });

  it('drops only one leading 0', () => {
    expect(toE164('IN', '00000 00777')).toBe('+91000000777');
  });

  it('gives an empty string when nothing was typed', () => {
    expect(toE164('IN', '  ')).toBe('');
  });
});

describe('formatPhone', () => {
  it('separates the dial code and groups the last five digits', () => {
    expect(formatPhone('+910000000001')).toBe('+91 00000 00001');
    expect(formatPhone('+971501234567')).toBe('+971 5012 34567');
  });

  it('leaves unknown dial codes and empty values alone', () => {
    expect(formatPhone('+3312345678')).toBe('+3312345678');
    expect(formatPhone(null)).toBeNull();
  });
});
