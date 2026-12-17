import { and, eq } from 'drizzle-orm';
import type { Db } from '../client';
import { batches, courseSubjects, courses, lessons, plans, subjects } from '../schema';
import { COURSES, SUBJECTS } from './courses';
import { readLessons } from './curriculum';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/**
 * Adds the courses, subjects, lessons, plans and batches that are missing.
 * It never changes or removes a row that is already there, because staff will
 * edit these in the super admin dashboard. To start again from this list on
 * your own database: `pnpm db:reset`.
 */
export async function seedCatalogue(tx: Tx) {
  const subjectIds = new Map<string, string>();
  for (const subject of SUBJECTS) {
    await tx
      .insert(subjects)
      .values({
        code: subject.code,
        titleEn: subject.titleEn,
        titleMl: subject.titleMl,
        titleAr: subject.titleAr,
        kitabTitleEn: subject.kitabTitleEn,
        kitabTitleAr: subject.kitabTitleAr,
      })
      .onConflictDoNothing({ target: subjects.code });
    const [row] = await tx
      .select({ id: subjects.id })
      .from(subjects)
      .where(eq(subjects.code, subject.code));
    if (!row) throw new Error(`Could not save subject ${subject.code}`);
    subjectIds.set(subject.code, row.id);

    if (subject.lessonsFile) {
      const rows = readLessons(subject.lessonsFile);
      await tx
        .insert(lessons)
        .values(rows.map((lesson) => ({ ...lesson, subjectId: row.id })))
        .onConflictDoNothing({ target: [lessons.subjectId, lessons.number] });
    }
  }

  for (const course of COURSES) {
    await tx
      .insert(courses)
      .values({
        code: course.code,
        titleEn: course.titleEn,
        titleMl: course.titleMl,
        titleAr: course.titleAr,
        audience: course.audience,
        isFree: course.isFree,
        format: course.format,
        durationYears: course.durationYears,
        sortOrder: course.sortOrder,
        status: 'published',
      })
      .onConflictDoNothing({ target: courses.code });
    const [row] = await tx
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.code, course.code));
    if (!row) throw new Error(`Could not save course ${course.code}`);

    await tx
      .insert(courseSubjects)
      .values(
        course.subjects.map((link, index) => ({
          courseId: row.id,
          subjectId: subjectIds.get(link.code) as string,
          yearNo: link.yearNo,
          sortOrder: index + 1,
        })),
      )
      .onConflictDoNothing();

    for (const plan of course.plans) {
      const active = await tx
        .select({ id: plans.id })
        .from(plans)
        .where(
          and(
            eq(plans.courseId, row.id),
            eq(plans.months, plan.months),
            eq(plans.status, 'active'),
          ),
        );
      if (active.length === 0) await tx.insert(plans).values({ ...plan, courseId: row.id });
    }

    if (course.batches.length > 0) {
      await tx
        .insert(batches)
        .values(course.batches.map((batch) => ({ ...batch, courseId: row.id })))
        .onConflictDoNothing({ target: batches.code });
    }
  }
}
