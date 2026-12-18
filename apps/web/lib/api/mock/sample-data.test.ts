import { COURSES, SUBJECTS } from '@suffa/db/catalogue';
import { describe, expect, it } from 'vitest';
import { coverFor } from '../../covers';
import { SAMPLE_COURSES, SAMPLE_SUBJECTS } from './sample-data';

// Sample mode must show the catalogue the database seed loads (#98): the same
// course codes, subjects and fee plans, so a screen built on sample data works
// unchanged on the real API.

describe('sample catalogue', () => {
  it('has the seed courses, in the seed order', () => {
    expect(SAMPLE_COURSES.map((course) => course.code)).toEqual(
      COURSES.map((course) => course.code),
    );
  });

  it('gives each course the seed subjects, plans and first class day', () => {
    for (const seed of COURSES) {
      const course = SAMPLE_COURSES.find((item) => item.code === seed.code);
      expect(course?.subjects.map((subject) => subject.code)).toEqual(
        seed.subjects.map((subject) => subject.code),
      );
      expect(
        course?.plans.map(({ months, priceMinor, listPriceMinor }) => ({
          months,
          priceMinor,
          listPriceMinor,
        })),
      ).toEqual(seed.plans);
      expect(course?.isFree).toBe(seed.isFree);
      expect(course?.startsOn).toBe(seed.batches[0]?.startsOn ?? null);
    }
  });

  it('has the seed subjects, each with a cover', () => {
    expect(SAMPLE_SUBJECTS.map((subject) => subject.code)).toEqual(
      SUBJECTS.map((subject) => subject.code),
    );
    for (const subject of SAMPLE_SUBJECTS) expect(coverFor(subject.code)).not.toBeNull();
  });
});
