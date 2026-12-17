import { describe, expect, it } from 'vitest';
import { startDate } from './programmes';

describe('startDate', () => {
  it('reads the API date as that calendar day, whatever the time zone', () => {
    expect(startDate({ startsOn: '2027-02-08' })?.toISOString()).toBe('2027-02-08T00:00:00.000Z');
  });

  it('is null when the start date is not set', () => {
    expect(startDate({ startsOn: null })).toBeNull();
  });
});
