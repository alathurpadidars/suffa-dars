import { Course, ListCoursesResponse } from '@suffa/contracts/catalogue';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { buildTestApp } from '../../../test/helpers';
import type { App } from '../../app';

let app: App | undefined;
afterEach(async () => {
  await app?.close();
  app = undefined;
});

async function get(url: string, language?: string) {
  app ??= await buildTestApp();
  return app.inject({
    method: 'GET',
    url,
    headers: language ? { 'accept-language': language } : {},
  });
}

describe('GET /v1/courses', () => {
  it('lists the published courses for anyone, signed in or not', async () => {
    const res = await get('/v1/courses', 'en');
    expect(res.statusCode).toBe(200);
    const body = ListCoursesResponse.parse(res.json());
    expect(body.items.map((course) => [course.code, course.audience, course.isFree])).toEqual([
      ['men', 'men', false],
      ['women', 'women', false],
      ['tahseen', 'all', true],
      ['qasas', 'all', true],
    ]);
    expect(res.headers['cache-control']).toBe('public, max-age=60');
    expect(res.headers.vary).toContain('accept-language');
  });

  it('gives a paid course its three plans in whole paise', async () => {
    const res = await get('/v1/courses', 'en');
    const men = ListCoursesResponse.parse(res.json()).items[0];
    expect(
      men?.plans.map(({ months, priceMinor, listPriceMinor }) => [
        months,
        priceMinor,
        listPriceMinor,
      ]),
    ).toEqual([
      [3, 50000, 50000],
      [6, 89900, 100000],
      [12, 169900, 200000],
    ]);
    expect(men?.feeMinor).toBe(169900);
    expect(men?.startsOn).toBe('2027-02-08');
    expect(men?.durationText).toBe('1 year');
    expect(men?.subjects.map((subject) => subject.title)).toEqual(['Fiqh', 'Tasawwuf']);
    for (const plan of men?.plans ?? []) expect(Number.isInteger(plan.priceMinor)).toBe(true);
  });

  it('gives a free course no plans, a fee of 0 and no start date', async () => {
    const res = await get('/v1/courses', 'en');
    const qasas = ListCoursesResponse.parse(res.json()).items.find((c) => c.code === 'qasas');
    expect(qasas).toMatchObject({
      isFree: true,
      format: 'audio',
      feeMinor: 0,
      plans: [],
      startsOn: null,
      durationYears: null,
      durationText: null,
    });
  });

  it('answers in Malayalam by default, and in English where Malayalam is not written yet', async () => {
    const res = await get('/v1/courses');
    const items = ListCoursesResponse.parse(res.json()).items;
    const tahseen = items.find((c) => c.code === 'tahseen');
    expect(tahseen?.title).toBe('തഹ്സീനുൽ ഖിറാഅ');
    const women = items.find((c) => c.code === 'women');
    expect(women?.title).toBe("Women's course");
    expect(women?.durationText).toBe('2 വർഷം');
    expect(women?.subjects.map((s) => s.title)).toEqual(['ഫിഖ്ഹ്', 'തസവ്വുഫ്']);
  });

  it('follows the preference order in Accept-Language', async () => {
    const res = await get('/v1/courses', 'ar, en-GB;q=0.8, ml;q=0.5');
    const tahseen = ListCoursesResponse.parse(res.json()).items.find((c) => c.code === 'tahseen');
    expect(tahseen?.title).toBe("Tahseen al-Qira'ah");
  });

  it('leaves out courses that are not published', async () => {
    const database = await createTestDatabase();
    await database.db
      .update(schema.courses)
      .set({ status: 'draft' })
      .where(eq(schema.courses.code, 'qasas'));
    app = await buildTestApp({ db: database.db });
    app.addHook('onClose', async () => database.close());

    const list = await get('/v1/courses');
    expect(ListCoursesResponse.parse(list.json()).items.map((c) => c.code)).not.toContain('qasas');
    expect((await get('/v1/courses/qasas')).statusCode).toBe(404);
  });

  it('shows retired plans to nobody', async () => {
    const database = await createTestDatabase();
    await database.db
      .update(schema.plans)
      .set({ status: 'retired' })
      .where(eq(schema.plans.months, 3));
    app = await buildTestApp({ db: database.db });
    app.addHook('onClose', async () => database.close());

    const men = Course.parse((await get('/v1/courses/men', 'en')).json());
    expect(men.plans.map((plan) => plan.months)).toEqual([6, 12]);
  });
});

describe('GET /v1/courses/{code}', () => {
  it('answers one course', async () => {
    const res = await get('/v1/courses/women', 'en');
    expect(res.statusCode).toBe(200);
    const women = Course.parse(res.json());
    expect(women).toMatchObject({ code: 'women', audience: 'women', durationYears: 2 });
  });

  it('answers 404 COURSE_NOT_FOUND for an unknown code', async () => {
    const res = await get('/v1/courses/nothing-here');
    expect(res.statusCode).toBe(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(Problem.parse(res.json())).toMatchObject({ status: 404, code: 'COURSE_NOT_FOUND' });
  });

  it('answers 400 for a code that is far too long', async () => {
    const res = await get(`/v1/courses/${'x'.repeat(65)}`);
    expect(res.statusCode).toBe(400);
    expect(res.json()).toMatchObject({ code: 'VALIDATION_FAILED' });
  });
});
