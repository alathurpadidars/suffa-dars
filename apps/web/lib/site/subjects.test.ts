import { describe, expect, it } from 'vitest';
import { subjectColour } from './subjects';

describe('subjectColour', () => {
  it('gives each subject of the prototypes its colour, by the API code', () => {
    expect(subjectColour('FIQH')).toBe('#0859df');
    expect(subjectColour('TASAWWUF')).toBe('#157a58');
    expect(subjectColour('tahseen')).toBe('#0e7490');
  });

  it('falls back to the brand blue for any other subject', () => {
    expect(subjectColour('NEW')).toBe('#0859df');
  });
});
