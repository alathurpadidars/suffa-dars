import type { Track } from '@suffa/contracts/common';
import type { AdminStudent } from '@suffa/contracts/students';

export type StudentCourseFilter = 'all' | 'active' | 'pending' | 'none';

export type StudentFilters = {
  query: string;
  track: Track | 'all';
  course: StudentCourseFilter;
};

export const noStudentFilters: StudentFilters = { query: '', track: 'all', course: 'all' };

function matchesQuery(student: AdminStudent, query: string): boolean {
  const text = query.trim().toLocaleLowerCase();
  if (!text) return true;
  if (student.fullName.toLocaleLowerCase().includes(text)) return true;
  if (student.email?.toLocaleLowerCase().includes(text)) return true;
  // Phone numbers match on digits only, so "98765 43210" finds "+919876543210".
  const digits = text.replace(/\D/g, '');
  return digits.length >= 3 && (student.phone ?? '').replace(/\D/g, '').includes(digits);
}

function matchesCourse(student: AdminStudent, course: StudentCourseFilter): boolean {
  switch (course) {
    case 'all':
      return true;
    case 'active':
      return student.enrolments.some((item) => item.status === 'active');
    case 'pending':
      return student.enrolments.some((item) => item.status === 'pending_payment');
    case 'none':
      return student.enrolments.length === 0;
  }
}

/** The students shown for a search and filters, in the order given (newest first). */
export function filterStudents(items: AdminStudent[], filters: StudentFilters): AdminStudent[] {
  return items.filter(
    (student) =>
      (filters.track === 'all' || student.track === filters.track) &&
      matchesCourse(student, filters.course) &&
      matchesQuery(student, filters.query),
  );
}
