import { Course } from '@suffa/contracts/catalogue';
import { describe, expect, it } from 'vitest';
import { SAMPLE_COURSES } from './mock/sample-data';
import { createHttpSiteApi } from './site.http';

const BASE = 'http://localhost:4000';

/** A course as GET /v1/courses answers it (apps/api courses module), with its plans. */
const MENS_COURSE = {
  id: '019b2c4e-0000-7000-8000-a00000000001',
  code: 'men',
  title: "Men's course",
  summary: null,
  audience: 'men',
  isFree: false,
  format: 'video',
  feeMinor: 169900,
  currency: 'INR',
  plans: [
    {
      id: '019b2c4e-0000-7000-8000-a00000000011',
      months: 3,
      priceMinor: 50000,
      listPriceMinor: 50000,
      currency: 'INR',
    },
  ],
  startsOn: '2027-02-08',
  durationYears: 1,
  durationText: '1 year',
  subjects: [],
};

describe('HTTP site adapter', () => {
  it('reads the courses and their plans from the API', async () => {
    let seen = '';
    const api = createHttpSiteApi(BASE, async (input) => {
      seen = String(input);
      return new Response(JSON.stringify({ items: [MENS_COURSE] }), { status: 200 });
    });
    const [course] = await api.listCourses();
    expect(seen).toBe(`${BASE}/v1/courses`);
    expect(course?.plans).toEqual([expect.objectContaining({ months: 3, priceMinor: 50000 })]);
  });

  it('asks for one course by its code', async () => {
    let seen = '';
    const api = createHttpSiteApi(BASE, async (input) => {
      seen = String(input);
      return new Response(JSON.stringify(MENS_COURSE), { status: 200 });
    });
    expect((await api.getCourse('men')).code).toBe('men');
    expect(seen).toBe(`${BASE}/v1/courses/men`);
  });
});

describe('sample courses', () => {
  it('match the contract, with the D-04 plans on the paid courses, shortest first', () => {
    for (const course of SAMPLE_COURSES) {
      expect(Course.safeParse(course).success).toBe(true);
      const months = course.plans.map((plan) => plan.months);
      expect(months).toEqual(course.isFree ? [] : [3, 6, 12]);
    }
  });
});
