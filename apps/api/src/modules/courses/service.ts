import type { Course } from '@suffa/contracts/catalogue';
import type { SubjectOption } from '@suffa/contracts/curriculum';
import type { LessonRef } from '@suffa/contracts/learning';
import type { Db } from '@suffa/db';
import { ApiProblem } from '../../core/errors';
import { type Locale, localText } from '../../core/locale';
import {
  type CourseDetails,
  findCoursesById,
  findLesson,
  findPublishedCourses,
  findSubjectWithLessons,
  type LessonRow,
} from './repository';
import { CourseProblemCode } from './schemas';

// The public catalogue: anyone may read it, signed in or not, so there is no
// can() check (AGENTS.md rule 7 applies to everything that is not public).

/** Published courses, in the order staff set. */
export async function listCourses(db: Db, locale: Locale): Promise<Course[]> {
  const rows = await findPublishedCourses(db);
  return rows.map((row) => toCourse(row, locale));
}

/** One published course by its code, or 404 COURSE_NOT_FOUND. */
export async function getCourse(db: Db, code: string, locale: Locale): Promise<Course> {
  const [row] = await findPublishedCourses(db, { code });
  if (!row) {
    throw new ApiProblem({
      status: 404,
      code: CourseProblemCode.courseNotFound,
      title: 'Course not found',
    });
  }
  return toCourse(row, locale);
}

function toCourse({ course, subjects, plans, batches }: CourseDetails, locale: Locale): Course {
  const fullYear = plans.find((plan) => plan.months === 12);
  return {
    id: course.id,
    code: course.code,
    title: localText(locale, { en: course.titleEn, ml: course.titleMl }),
    summary: localText(locale, { en: course.summaryEn, ml: course.summaryMl }),
    audience: course.audience as Course['audience'],
    isFree: course.isFree,
    format: course.format as Course['format'],
    feeMinor: course.isFree ? 0 : (fullYear?.priceMinor ?? null),
    currency: 'INR',
    plans: plans.map((plan) => ({
      id: plan.id,
      months: plan.months,
      priceMinor: plan.priceMinor,
      listPriceMinor: plan.listPriceMinor,
      currency: 'INR',
    })),
    startsOn: batches[0]?.startsOn ?? null,
    durationYears: course.durationYears,
    durationText: course.durationYears === null ? null : years(course.durationYears, locale),
    subjects: subjects.map((subject) => ({
      id: subject.id,
      code: subject.code,
      title: localText(locale, { en: subject.titleEn, ml: subject.titleMl }),
    })),
  };
}

/** "1 year", "2 വർഷം": formatted by the runtime's own locale data, not hand-written text. */
function years(count: number, locale: Locale) {
  return new Intl.NumberFormat(locale, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(
    count,
  );
}

/** What other modules need to know about a course, in the request's language. */
export type CourseFacts = {
  id: string;
  code: string;
  title: string;
  audience: 'men' | 'women' | 'all';
  isFree: boolean;
  published: boolean;
  subjects: { id: string; code: string; title: string }[];
  /** Every plan, retired ones too: an enrolment keeps the plan it was made with. */
  plans: {
    id: string;
    months: number;
    priceMinor: number;
    listPriceMinor: number;
    currency: 'INR';
    active: boolean;
  }[];
  batches: { id: string; code: string; startsOn: string; status: string }[];
};

/**
 * Courses by id, for the enrolments and payments modules, which keep course,
 * plan and batch ids but never read the course tables themselves.
 */
export async function getCourseFacts(
  db: Db,
  ids: readonly string[],
  locale: Locale,
): Promise<Map<string, CourseFacts>> {
  const rows = await findCoursesById(db, ids);
  return new Map(
    rows.map(({ course, subjects, plans, batches }) => [
      course.id,
      {
        id: course.id,
        code: course.code,
        title: localText(locale, { en: course.titleEn, ml: course.titleMl }),
        audience: course.audience as CourseFacts['audience'],
        isFree: course.isFree,
        published: course.status === 'published',
        subjects: subjects.map((subject) => ({
          id: subject.id,
          code: subject.code,
          title: localText(locale, { en: subject.titleEn, ml: subject.titleMl }),
        })),
        plans: plans.map((plan) => ({
          id: plan.id,
          months: plan.months,
          priceMinor: plan.priceMinor,
          listPriceMinor: plan.listPriceMinor,
          currency: 'INR' as const,
          active: plan.status === 'active',
        })),
        batches: batches.map((batch) => ({
          id: batch.id,
          code: batch.code,
          startsOn: batch.startsOn,
          status: batch.status,
        })),
      },
    ]),
  );
}

// ---- For the media and learning modules (#91, #92) ----------------------------

/**
 * A subject and its lessons in order, titles in the locale; null when there is
 * no such subject. Lessons are the same for every course and track that teaches
 * the subject, so this reads no student data and needs no track filter.
 */
export async function getSubjectLessons(
  db: Db,
  subjectId: string,
  locale: Locale,
): Promise<{ subject: SubjectOption; lessons: LessonRef[] } | null> {
  const found = await findSubjectWithLessons(db, subjectId);
  if (!found) return null;
  const { subject, lessons } = found;
  return {
    subject: {
      id: subject.id,
      code: subject.code,
      title: localText(locale, { en: subject.titleEn, ml: subject.titleMl }),
    },
    lessons: lessons.map((lesson) => toLessonRef(lesson, locale)),
  };
}

/** One lesson, or null when there is no such lesson. */
export async function getLesson(
  db: Db,
  lessonId: string,
  locale: Locale,
): Promise<LessonRef | null> {
  const row = await findLesson(db, lessonId);
  return row ? toLessonRef(row, locale) : null;
}

function toLessonRef(lesson: LessonRow, locale: Locale): LessonRef {
  return {
    id: lesson.id,
    subjectId: lesson.subjectId,
    number: lesson.number,
    kind: lesson.kind as LessonRef['kind'],
    title: localText(locale, { en: lesson.titleEn, ml: lesson.titleMl }),
    titleAr: lesson.titleAr,
  };
}
