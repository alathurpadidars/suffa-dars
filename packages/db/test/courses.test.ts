import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { asc, eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import type { Database } from '../src/client';
import { batches, courseSubjects, courses, lessons, plans, subjects } from '../src/schema';
import { COURSES, readLessons, SUBJECTS, seed } from '../src/seed';
import { parseCsv } from '../src/seed/csv';
import { createTestDatabase } from '../src/testing';

let database: Database | undefined;
afterEach(async () => {
  await database?.close();
  database = undefined;
});

async function courseId(db: Database['db'], code: string) {
  const [row] = await db.select({ id: courses.id }).from(courses).where(eq(courses.code, code));
  if (!row) throw new Error(`course ${code} missing`);
  return row.id;
}

describe('course seed', () => {
  it('adds the four courses, their subjects, lessons, plans and batches', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const rows = await db.select().from(courses).orderBy(asc(courses.sortOrder));
    expect(rows.map((c) => [c.code, c.audience, c.isFree, c.format, c.durationYears])).toEqual([
      ['men', 'men', false, 'video', 1],
      ['women', 'women', false, 'video', 2],
      ['tahseen', 'all', true, 'video', null],
      ['qasas', 'all', true, 'audio', null],
    ]);
    expect(await db.$count(subjects)).toBe(SUBJECTS.length);
    expect(await db.$count(batches)).toBe(2);

    // Fiqh, Tasawwuf and Tahseen have 30 lessons each; Qasas has none yet.
    const counts = await db
      .select({
        code: subjects.code,
        lessons: db.$count(lessons, eq(lessons.subjectId, subjects.id)),
      })
      .from(subjects)
      .orderBy(asc(subjects.code));
    expect(counts).toEqual([
      { code: 'FIQH', lessons: 30 },
      { code: 'QASAS', lessons: 0 },
      { code: 'TAHSEEN', lessons: 30 },
      { code: 'TASAWWUF', lessons: 30 },
    ]);
  });

  it('gives each paid course the three plans in paise, and free courses none', async () => {
    database = await createTestDatabase();
    const { db } = database;
    for (const code of ['men', 'women']) {
      const rows = await db
        .select({ months: plans.months, price: plans.priceMinor, list: plans.listPriceMinor })
        .from(plans)
        .where(eq(plans.courseId, await courseId(db, code)))
        .orderBy(asc(plans.months));
      expect(rows).toEqual([
        { months: 3, price: 50000, list: 50000 },
        { months: 6, price: 89900, list: 100000 },
        { months: 12, price: 169900, list: 200000 },
      ]);
    }
    expect(await db.$count(plans, eq(plans.courseId, await courseId(db, 'tahseen')))).toBe(0);
  });

  it('shares one Fiqh subject between the two paid courses', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const [fiqh] = await db.select().from(subjects).where(eq(subjects.code, 'FIQH'));
    const links = await db
      .select({ courseId: courseSubjects.courseId })
      .from(courseSubjects)
      .where(eq(courseSubjects.subjectId, fiqh?.id ?? ''));
    expect(links).toHaveLength(2);
  });

  it('can run again without duplicating or overwriting anything', async () => {
    database = await createTestDatabase();
    const { db } = database;
    await db.update(courses).set({ titleEn: 'Edited by staff' }).where(eq(courses.code, 'men'));
    await seed(db, { demo: true });
    await seed(db, { demo: true });
    expect(await db.$count(courses)).toBe(COURSES.length);
    expect(await db.$count(lessons)).toBe(90);
    expect(await db.$count(plans)).toBe(6);
    expect(await db.$count(courseSubjects)).toBe(6);
    const [men] = await db.select().from(courses).where(eq(courses.code, 'men'));
    expect(men?.titleEn).toBe('Edited by staff');
  });
});

describe('course rules in the database', () => {
  it('refuses a paid course for everyone', async () => {
    database = await createTestDatabase({ seeded: false });
    await expect(
      database.db
        .insert(courses)
        .values({ code: 'x', titleEn: 'X', audience: 'all', isFree: false }),
    ).rejects.toThrow();
  });

  it('refuses a price above its list price, and a second active plan of the same length', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const men = await courseId(db, 'men');
    await expect(
      db.insert(plans).values({ courseId: men, months: 1, priceMinor: 500, listPriceMinor: 400 }),
    ).rejects.toThrow();
    await expect(
      db
        .insert(plans)
        .values({ courseId: men, months: 3, priceMinor: 60000, listPriceMinor: 60000 }),
    ).rejects.toThrow();
    // A retired plan of the same length is allowed, so a price change keeps its history.
    await db.update(plans).set({ status: 'retired' }).where(eq(plans.months, 3));
    await db
      .insert(plans)
      .values({ courseId: men, months: 3, priceMinor: 60000, listPriceMinor: 60000 });
  });

  it('refuses money that is not a whole number of paise', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const men = await courseId(db, 'men');
    await expect(
      db.insert(plans).values({ courseId: men, months: 2, priceMinor: 499.5, listPriceMinor: 500 }),
    ).rejects.toThrow();
  });
});

describe('lesson lists', () => {
  it('reads quoted fields with commas', () => {
    expect(parseCsv('a,b\n1,"x, ""y"""\r\n')).toEqual([{ a: '1', b: 'x, "y"' }]);
  });

  it('checks the numbering and the titles', () => {
    const folder = pathToFileURL(`${mkdtempSync(join(tmpdir(), 'lessons-'))}/`);
    const header = 'module_no,kind,reference_type,reference_value,title_ar,title_ml,title_en\n';
    writeFileSync(new URL('gap.csv', folder), `${header}1,teaching,,,a,b,\n3,teaching,,,a,b,\n`);
    writeFileSync(new URL('no-ml.csv', folder), `${header}1,teaching,,,a,,\n`);
    writeFileSync(new URL('kind.csv', folder), `${header}1,lecture,,,a,b,\n`);
    expect(() => readLessons('gap.csv', folder)).toThrow('module_no should be 2');
    expect(() => readLessons('no-ml.csv', folder)).toThrow('title_ml');
    expect(() => readLessons('kind.csv', folder)).toThrow('unknown kind');
  });

  it('accepts every list in docs/academics/data', () => {
    for (const subject of SUBJECTS) {
      if (subject.lessonsFile) expect(readLessons(subject.lessonsFile)).toHaveLength(30);
    }
  });
});
