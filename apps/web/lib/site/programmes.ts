import type { Course } from '@suffa/contracts/catalogue';

// Rules for the paid course pages (the prototype's `programme()` view), kept apart from
// the components so they are tested.

/** The Gregorian start date as a Date at midnight UTC, or null when it is not set. */
export function startDate(course: Pick<Course, 'startsOn'>): Date | null {
  return course.startsOn ? new Date(`${course.startsOn}T00:00:00Z`) : null;
}
