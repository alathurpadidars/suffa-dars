import type { Course, PublicClass } from '@suffa/contracts/catalogue';
import type { SubjectOption } from '@suffa/contracts/curriculum';

// Pure rules for the course pages (issue #35), kept apart from the components so they are
// tested. Whether a course is free comes from the catalogue API (`isFree`), never from
// its code: the website lists whatever the API publishes.

/** The free courses and the paid courses, each in the order the API sent them. */
export function splitCatalogue(courses: readonly Course[]): { free: Course[]; paid: Course[] } {
  return {
    free: courses.filter((course) => course.isFree),
    paid: courses.filter((course) => !course.isFree),
  };
}

/** The subject whose cover stands for the course: its first subject, if it has one. */
export function coverCode(course: Pick<Course, 'subjects'>): string {
  return course.subjects[0]?.code ?? '';
}

/** The published free classes that belong to this course, matched by subject. */
export function classesOfCourse(
  classes: readonly PublicClass[],
  course: Pick<Course, 'subjects'>,
): PublicClass[] {
  const subjects = new Set(course.subjects.map((subject) => subject.id));
  return classes.filter((item) => subjects.has(item.subject.id));
}

/** The subjects of several courses, each once, in first-seen order. */
export function distinctSubjects(courses: readonly Pick<Course, 'subjects'>[]): SubjectOption[] {
  const seen = new Map<string, SubjectOption>();
  for (const course of courses) {
    for (const subject of course.subjects) {
      if (!seen.has(subject.id)) seen.set(subject.id, subject);
    }
  }
  return [...seen.values()];
}

/** The titles of the subjects of several courses, each once, in first-seen order. */
export function subjectTitles(courses: readonly Pick<Course, 'subjects'>[]): string[] {
  return distinctSubjects(courses).map((subject) => subject.title);
}

/**
 * How many subjects each course has, when every course has the same number (for "2
 * subjects in each course"); null when they differ, or when there is no course or subject.
 */
export function subjectsPerCourse(courses: readonly Pick<Course, 'subjects'>[]): number | null {
  const counts = new Set(courses.map((course) => course.subjects.length));
  const [count] = counts;
  return counts.size === 1 && count ? count : null;
}

/** The first class day among the courses ("2027-02-08"), or null when none has one. */
export function firstStartsOn(courses: readonly Pick<Course, 'startsOn'>[]): string | null {
  let first: string | null = null;
  for (const { startsOn } of courses) {
    // ISO dates (YYYY-MM-DD) sort as text.
    if (startsOn && (first === null || startsOn < first)) first = startsOn;
  }
  return first;
}
