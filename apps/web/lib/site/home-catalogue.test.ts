import type { Course } from '@suffa/contracts/catalogue';
import { describe, expect, it } from 'vitest';
import { createMockDb } from '../api/mock/db';
import { MemoryStorage } from '../api/mock/memory-storage';
import { createMockSiteApi } from '../api/mock/site.mock';
import { daysUntil, homeCatalogue, mainCourse } from './home-catalogue';

const sampleCourses = () =>
  createMockSiteApi({ db: createMockDb({ storage: new MemoryStorage() }) }).listCourses();

describe('homeCatalogue with the sample catalogue (mock mode = the seed, #98)', () => {
  it('shows the plans of the paid course, shortest first, with the 6-month plan marked', async () => {
    const { plans } = homeCatalogue(await sampleCourses());
    expect(plans.map((plan) => [plan.label, plan.amountMinor, plan.regularMinor])).toEqual([
      ['quarter', 50000, 50000],
      ['half', 89900, 100000],
      ['year', 169900, 200000],
    ]);
    expect(plans.map((plan) => plan.timesAYear)).toEqual([4, 2, 1]);
    expect(plans.filter((plan) => plan.best).map((plan) => plan.months)).toEqual([6]);
  });

  it('lists the subjects, the free courses and the first class day', async () => {
    const catalogue = homeCatalogue(await sampleCourses());
    expect(catalogue.subjects).toEqual(['fiqh', 'tasawwuf', 'tahseen', 'qasas']);
    expect(catalogue.freeCourses).toEqual([
      { id: 'tahseen', format: 'video' },
      { id: 'qasas', format: 'audio' },
    ]);
    expect(catalogue.firstClassDay).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('homeCatalogue without plans', () => {
  it('has no plans, so the page says "to be announced"', async () => {
    const courses = (await sampleCourses()).map((course) => ({ ...course, plans: [] }));
    expect(homeCatalogue(courses).plans).toEqual([]);
    expect(homeCatalogue([]).firstClassDay).toBeNull();
  });
});

describe('mainCourse', () => {
  it("prefers the men's course, then any paid course", async () => {
    const courses = await sampleCourses();
    expect(mainCourse(courses)?.code).toBe('men');
    const women = courses.filter((course: Course) => course.code !== 'men');
    expect(mainCourse(women)?.code).toBe('women');
    expect(mainCourse(courses.filter((course) => course.isFree))).toBeNull();
  });
});

describe('daysUntil', () => {
  it('counts whole days, and zero or less once the day has come', () => {
    expect(daysUntil('2027-02-08', '2026-12-18')).toBe(52);
    expect(daysUntil('2027-02-08', '2027-02-08')).toBe(0);
    expect(daysUntil('2027-02-08', '2027-02-10')).toBe(-2);
  });
});
