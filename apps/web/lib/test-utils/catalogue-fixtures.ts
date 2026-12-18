import type { Course, Plan, PublicClass } from '@suffa/contracts/catalogue';

// TEST FIXTURES ONLY. Never import this file from app code: the website shows what the
// catalogue API returns, with no stand-in data (CLAUDE.md, issue #35).
//
// Each object has the shape of GET /v1/courses/{code} (packages/contracts/src/catalogue.ts)
// and the tests check it with the Zod contract. The prices are decision log D-04 in paise;
// the course and subject names are the ones in D-02 and the seed (packages/db/src/seed).
// There is no course description (summary: null), as in the API until the academic team
// writes it. Lesson titles are neutral test words, not course content.

const plan = (id: string, months: number, priceMinor: number, listPriceMinor: number): Plan => ({
  id,
  months,
  priceMinor,
  listPriceMinor,
  currency: 'INR',
});

const PLANS: Plan[] = [
  // Out of order on purpose: the page sorts them, shortest first.
  plan('0193b5a0-0000-7000-8000-000000000013', 12, 169900, 200000),
  plan('0193b5a0-0000-7000-8000-000000000011', 3, 50000, 50000),
  plan('0193b5a0-0000-7000-8000-000000000012', 6, 89900, 100000),
];

const SUBJECTS: Course['subjects'] = [
  { id: '0193b5a0-0000-7000-8000-000000000021', code: 'FIQH', title: 'Fiqh' },
  { id: '0193b5a0-0000-7000-8000-000000000022', code: 'TASAWWUF', title: 'Tasawwuf' },
];

export const MEN_COURSE_FIXTURE: Course = {
  id: '0193b5a0-0000-7000-8000-000000000001',
  code: 'men',
  title: 'Men’s course',
  summary: null,
  audience: 'men',
  isFree: false,
  format: 'video',
  // Deprecated (use plans). A value no plan has, so a test can prove it is never shown.
  feeMinor: 123400,
  currency: 'INR',
  plans: PLANS,
  startsOn: '2027-02-08',
  durationYears: 1,
  durationText: '1 year',
  subjects: SUBJECTS,
};

export const WOMEN_COURSE_FIXTURE: Course = {
  ...MEN_COURSE_FIXTURE,
  id: '0193b5a0-0000-7000-8000-000000000002',
  code: 'women',
  title: 'Women’s course',
  audience: 'women',
  durationYears: 2,
  durationText: '2 years',
};

const TAHSEEN: Course['subjects'][number] = {
  id: '0193b5a0-0000-7000-8000-000000000023',
  code: 'TAHSEEN',
  title: 'Tahseen',
};

/** A free course as the API sends it: open to everyone, no plans, no fee (D-02). */
export const TAHSEEN_COURSE_FIXTURE: Course = {
  id: '0193b5a0-0000-7000-8000-000000000003',
  code: 'tahseen',
  title: 'Tahseen al-Qira’ah',
  summary: null,
  audience: 'all',
  isFree: true,
  format: 'video',
  feeMinor: null,
  currency: 'INR',
  plans: [],
  startsOn: null,
  durationYears: null,
  durationText: null,
  subjects: [TAHSEEN],
};

export const QASAS_COURSE_FIXTURE: Course = {
  ...TAHSEEN_COURSE_FIXTURE,
  id: '0193b5a0-0000-7000-8000-000000000004',
  code: 'qasas',
  title: 'Qasas al-Nabiyyin',
  format: 'audio',
  subjects: [{ id: '0193b5a0-0000-7000-8000-000000000024', code: 'QASAS', title: 'Qasas' }],
};

/** GET /v1/courses: the free courses first, as the seed orders them. */
export const CATALOGUE_FIXTURE: Course[] = [
  MEN_COURSE_FIXTURE,
  WOMEN_COURSE_FIXTURE,
  TAHSEEN_COURSE_FIXTURE,
  QASAS_COURSE_FIXTURE,
];

const freeClass = (n: number, subject: Course['subjects'][number]): PublicClass => ({
  id: `0193b5a0-0000-7000-8000-0000000001${String(n).padStart(2, '0')}`,
  title: `Test lesson ${n}`,
  subject,
  mediaType: subject.code === 'QASAS' ? 'audio' : 'video',
  accessLevel: 'free',
  thumbnailRef: null,
  publishedAt: '2026-12-01T06:00:00.000Z',
});

/** GET /v1/classes?access=free: two Tahseen lessons and no Qasas part yet. */
export const FREE_CLASSES_FIXTURE: PublicClass[] = [freeClass(1, TAHSEEN), freeClass(2, TAHSEEN)];
