import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, asc, eq, inArray } from '@suffa/db/orm';

// Queries only the courses module's own tables (README.md). The catalogue is
// public, so no track filter applies here: the women's course is listed for
// everyone, and its students and their data are never read by this module.

const { courses, subjects, courseSubjects, plans, batches, lessons } = schema;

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

export type SubjectRow = typeof subjects.$inferSelect;
export type LessonRow = typeof lessons.$inferSelect;

/** A subject by id, with its lessons in order; null when there is no such subject. */
export async function findSubjectWithLessons(
  db: Db,
  subjectId: string,
): Promise<{ subject: SubjectRow; lessons: LessonRow[] } | null> {
  const [subject] = await db.select().from(subjects).where(eq(subjects.id, subjectId));
  if (!subject) return null;
  const rows = await db
    .select()
    .from(lessons)
    .where(eq(lessons.subjectId, subjectId))
    .orderBy(asc(lessons.number));
  return { subject, lessons: rows };
}

/** One lesson by id, or null. */
export async function findLesson(db: Db, lessonId: string): Promise<LessonRow | null> {
  const [row] = await db.select().from(lessons).where(eq(lessons.id, lessonId));
  return row ?? null;
}
