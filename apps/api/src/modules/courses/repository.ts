import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, asc, eq, inArray } from '@suffa/db/orm';

// Queries only the courses module's own tables (README.md). The catalogue is
// public, so no track filter applies here: the women's course is listed for
// everyone, and its students and their data are never read by this module.

const { courses, subjects, courseSubjects, plans, batches } = schema;

export type CourseRow = typeof courses.$inferSelect;
export type SubjectLink = {
  courseId: string;
  id: string;
  code: string;
  titleEn: string;
  titleMl: string | null;
  yearNo: number;
};
export type PlanRow = typeof plans.$inferSelect;
export type BatchRow = typeof batches.$inferSelect;

export type CourseDetails = {
  course: CourseRow;
  subjects: SubjectLink[];
  plans: PlanRow[];
  batches: BatchRow[];
};

/** Published courses with their subjects, active plans and batches still to start. */
export async function findPublishedCourses(
  db: Db,
  filter: { code?: string } = {},
): Promise<CourseDetails[]> {
  const rows = await db
    .select()
    .from(courses)
    .where(
      and(
        eq(courses.status, 'published'),
        filter.code === undefined ? undefined : eq(courses.code, filter.code),
      ),
    )
    .orderBy(asc(courses.sortOrder), asc(courses.code));
  if (rows.length === 0) return [];
  const ids = rows.map((course) => course.id);

  // One after another, not Promise.all: inside a transaction `db` is one
  // connection, and pg refuses overlapping queries on one connection (pg@9).
  const subjectRows = await db
    .select({
      courseId: courseSubjects.courseId,
      id: subjects.id,
      code: subjects.code,
      titleEn: subjects.titleEn,
      titleMl: subjects.titleMl,
      yearNo: courseSubjects.yearNo,
    })
    .from(courseSubjects)
    .innerJoin(subjects, eq(subjects.id, courseSubjects.subjectId))
    .where(inArray(courseSubjects.courseId, ids))
    .orderBy(asc(courseSubjects.yearNo), asc(courseSubjects.sortOrder));
  const planRows = await db
    .select()
    .from(plans)
    .where(and(inArray(plans.courseId, ids), eq(plans.status, 'active')))
    .orderBy(asc(plans.months));
  const batchRows = await db
    .select()
    .from(batches)
    .where(
      and(inArray(batches.courseId, ids), inArray(batches.status, ['planned', 'admissions_open'])),
    )
    .orderBy(asc(batches.startsOn));

  return rows.map((course) => ({
    course,
    subjects: subjectRows.filter((row) => row.courseId === course.id),
    plans: planRows.filter((row) => row.courseId === course.id),
    batches: batchRows.filter((row) => row.courseId === course.id),
  }));
}

/**
 * Courses by id in any status, with every plan (retired ones too) and every
 * batch, for other modules that keep course ids (enrolments, payments).
 */
export async function findCoursesById(db: Db, ids: readonly string[]): Promise<CourseDetails[]> {
  if (ids.length === 0) return [];
  const list = [...new Set(ids)];
  // One after another: see findPublishedCourses.
  const rows = await db.select().from(courses).where(inArray(courses.id, list));
  const subjectRows = await db
    .select({
      courseId: courseSubjects.courseId,
      id: subjects.id,
      code: subjects.code,
      titleEn: subjects.titleEn,
      titleMl: subjects.titleMl,
      yearNo: courseSubjects.yearNo,
    })
    .from(courseSubjects)
    .innerJoin(subjects, eq(subjects.id, courseSubjects.subjectId))
    .where(inArray(courseSubjects.courseId, list))
    .orderBy(asc(courseSubjects.yearNo), asc(courseSubjects.sortOrder));
  const planRows = await db
    .select()
    .from(plans)
    .where(inArray(plans.courseId, list))
    .orderBy(asc(plans.months));
  const batchRows = await db
    .select()
    .from(batches)
    .where(inArray(batches.courseId, list))
    .orderBy(asc(batches.startsOn));
  return rows.map((course) => ({
    course,
    subjects: subjectRows.filter((row) => row.courseId === course.id),
    plans: planRows.filter((row) => row.courseId === course.id),
    batches: batchRows.filter((row) => row.courseId === course.id),
  }));
}
