import type { Course, PublicClass } from '@suffa/contracts/catalogue';
import { type Track, trackOf } from '@suffa/contracts/common';
import type { SubjectOption } from '@suffa/contracts/curriculum';
import type { AdminDoubt, StudentDoubt } from '@suffa/contracts/doubts';
import type { AdminClass } from '@suffa/contracts/media';
import type { AdminPayment } from '@suffa/contracts/payments';
import type { AdminStudent, CourseRef, Enrolment } from '@suffa/contracts/students';
import type { MockState } from './db';
import {
  SAMPLE_COURSES,
  SAMPLE_SUBJECTS,
  type StoredClass,
  type StoredDoubt,
  type StoredEnrolment,
  type StoredPayment,
  type StoredStudent,
} from './sample-data';

// Turns stored rows into the contract shapes, as the API's repositories would.

export function subjectById(id: string | null): SubjectOption | null {
  const found = SAMPLE_SUBJECTS.find((subject) => subject.id === id);
  return found ? { ...found } : null;
}

export function courseById(id: string): Course | null {
  const found = SAMPLE_COURSES.find((course) => course.id === id);
  return found ? structuredClone(found) : null;
}

export function courseRef(id: string): CourseRef {
  const course = courseById(id);
  return course
    ? { id: course.id, code: course.code, title: course.title }
    : { id, code: 'unknown', title: 'Unknown course' };
}

export function toAdminClass({ subjectId, ...stored }: StoredClass): AdminClass {
  return { ...stored, subject: subjectById(subjectId) };
}

/** Only published classes with a subject reach students. */
export function toPublicClass(stored: StoredClass): PublicClass | null {
  const subject = subjectById(stored.subjectId);
  if (stored.status !== 'published' || !subject || !stored.accessLevel || !stored.publishedAt) {
    return null;
  }
  return {
    id: stored.id,
    title: stored.title,
    subject,
    mediaType: stored.mediaType,
    accessLevel: stored.accessLevel,
    thumbnailRef: stored.thumbnailRef,
    publishedAt: stored.publishedAt,
  };
}

export function toEnrolment(stored: StoredEnrolment): Enrolment {
  return {
    id: stored.id,
    course: courseRef(stored.courseId),
    status: stored.status,
    source: stored.source,
    createdAt: stored.createdAt,
    activatedAt: stored.activatedAt,
  };
}

export function toAdminStudent(state: MockState, stored: StoredStudent): AdminStudent {
  return {
    id: stored.id,
    fullName: stored.fullName,
    gender: stored.gender,
    track: trackOf(stored.gender),
    phone: stored.phone,
    whatsapp: stored.whatsapp,
    email: stored.email,
    country: stored.country,
    createdAt: stored.createdAt,
    enrolments: state.enrolments
      .filter((enrolment) => enrolment.studentId === stored.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toEnrolment),
  };
}

export function trackOfStudent(state: MockState, studentId: string): Track {
  const student = state.students.find((item) => item.id === studentId);
  return student ? trackOf(student.gender) : 'men';
}

/**
 * Women's track privacy (CLAUDE.md rule 6): staff without `women_track.view` never
 * see women's-track students, nor anything that names them. Every staff read goes
 * through this check, the way the API's repositories filter by permission and track.
 */
export function staffMaySee(state: MockState, track: Track): boolean {
  return track === 'men' || state.staffCanSeeWomenTrack;
}

export function toAdminPayment(state: MockState, stored: StoredPayment): AdminPayment {
  const student = state.students.find((item) => item.id === stored.studentId);
  return {
    id: stored.id,
    student: {
      id: stored.studentId,
      fullName: student?.fullName ?? '',
      track: student ? trackOf(student.gender) : 'men',
    },
    course: courseRef(stored.courseId),
    amountMinor: stored.amountMinor,
    currency: 'INR',
    method: stored.method,
    status: stored.status,
    capturedAt: stored.capturedAt,
    receiptNo: stored.receiptNo,
  };
}

function doubtClass(state: MockState, classId: string) {
  const found = state.classes.find((item) => item.id === classId);
  return {
    class: { id: classId, title: found?.title ?? '' },
    subject: subjectById(found?.subjectId ?? null),
  };
}

export function toStudentDoubt(state: MockState, stored: StoredDoubt): StudentDoubt {
  return {
    id: stored.id,
    ...doubtClass(state, stored.classId),
    body: stored.body,
    isAnonymous: stored.isAnonymous,
    status: stored.status,
    createdAt: stored.createdAt,
    answer: stored.answer,
  };
}

export function toAdminDoubt(state: MockState, stored: StoredDoubt): AdminDoubt {
  const student = state.students.find((item) => item.id === stored.studentId);
  return {
    ...toStudentDoubt(state, stored),
    askedBy: stored.isAnonymous || !student ? null : { id: student.id, fullName: student.fullName },
    track: trackOfStudent(state, stored.studentId),
  };
}

export const newestFirst = <T extends { createdAt: string }>(a: T, b: T) =>
  b.createdAt.localeCompare(a.createdAt);
