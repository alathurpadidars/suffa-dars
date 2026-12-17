import type { Course } from '@suffa/contracts/catalogue';
import { trackOf } from '@suffa/contracts/common';
import { AskDoubtRequest } from '@suffa/contracts/doubts';
import {
  CompleteProfileRequest,
  type LearnerClass,
  LearnerProblemCode,
  type Me,
  SendCodeRequest,
  VerifyCodeRequest,
} from '@suffa/contracts/learner';
import type { LearnerApi } from '../learner';
import type { MockState } from './db';
import { createMockDb, emptySession, type MockDb, type MockOptions } from './db';
import { parseRequest, problem } from './errors';
import {
  courseById,
  newestFirst,
  toAdminPayment,
  toEnrolment,
  toPublicClass,
  toStudentDoubt,
} from './joins';
import { SAMPLE_COURSES, type StoredClass, type StoredStudent } from './sample-data';

// ---------------------------------------------------------------------------
// DEVELOPMENT-ONLY stand-in for sign-in and the student endpoints.
//
// Sign-in: no code is ever sent. Any 6 digits are accepted, because the "session" is
// only a value in this browser's localStorage and the mock never runs in production
// (lib/api/mode.ts). The real API sends codes by WhatsApp, Firebase SMS or email and
// sets an http-only session cookie (docs/13 section 5).
// ---------------------------------------------------------------------------

export function createMockLearnerApi(options: MockOptions | { db: MockDb }): LearnerApi {
  const db = 'db' in options ? options.db : createMockDb(options);

  const signedOut = () => problem(401, LearnerProblemCode.signedOut);

  function currentStudent(state: MockState): StoredStudent {
    const found = state.students.find((student) => student.id === state.session.studentId);
    if (!found) throw signedOut();
    return found;
  }

  function toMe(student: StoredStudent): Me {
    return {
      id: student.id,
      fullName: student.fullName,
      gender: student.gender,
      track: trackOf(student.gender),
      phone: student.phone,
      email: student.email,
      whatsapp: student.whatsapp,
      country: student.country,
    };
  }

  /** Courses this student studies now: active enrolments. */
  function activeCourses(state: MockState, studentId: string): Course[] {
    return state.enrolments
      .filter((item) => item.studentId === studentId && item.status === 'active')
      .map((item) => courseById(item.courseId))
      .filter((course): course is Course => course !== null);
  }

  function canWatch(state: MockState, studentId: string, stored: StoredClass): boolean {
    if (stored.accessLevel === 'free') return true;
    return activeCourses(state, studentId).some((course) =>
      course.subjects.some((subject) => subject.id === stored.subjectId),
    );
  }

  function toLearnerClass(state: MockState, studentId: string, stored: StoredClass) {
    const shown = toPublicClass(stored);
    if (!shown) return null;
    const { thumbnailRef: _thumbnail, ...rest } = shown;
    return { ...rest, canWatch: canWatch(state, studentId, stored) } satisfies LearnerClass;
  }

  function learnerClasses(state: MockState, studentId: string): LearnerClass[] {
    return state.classes
      .map((stored) => toLearnerClass(state, studentId, stored))
      .filter((item): item is LearnerClass => item !== null);
  }

  function watchableClass(state: MockState, studentId: string, classId: string): StoredClass {
    const stored = state.classes.find((item) => item.id === classId);
    if (!stored || !toPublicClass(stored)) throw problem(404, 'CLASS_NOT_FOUND');
    if (!canWatch(state, studentId, stored)) throw problem(403, LearnerProblemCode.classLocked);
    return stored;
  }

  return {
    async sendCode(request) {
      await db.settle();
      const data = parseRequest(SendCodeRequest, request);
      return db.update((state) => {
        const challengeId = db.newId();
        const phone = 'phone' in data ? data.phone : null;
        const email = 'email' in data ? data.email.toLowerCase() : null;
        state.session = { ...emptySession(), challenge: { id: challengeId, phone, email } };
        const sentTo = phone
          ? `•••• ${phone.slice(-4)}`
          : `${email?.slice(0, 1)}•••${email?.slice(email.indexOf('@'))}`;
        return { challengeId, channel: data.channel, sentTo };
      });
    },

    async verifyCode(request) {
      await db.settle();
      const data = parseRequest(VerifyCodeRequest, request);
      return db.update((state) => {
        const challenge = state.session.challenge;
        if (!challenge || challenge.id !== data.challengeId) {
          throw problem(400, LearnerProblemCode.codeInvalid, [{ field: 'code', code: 'invalid' }]);
        }
        const student = state.students.find((item) =>
          challenge.phone ? item.phone === challenge.phone : item.email === challenge.email,
        );
        if (student) {
          state.session = { ...emptySession(), studentId: student.id };
          return { result: 'signed_in' as const };
        }
        state.session = {
          ...emptySession(),
          newAccount: { phone: challenge.phone, email: challenge.email },
        };
        return { result: 'needs_profile' as const };
      });
    },

    async completeProfile(request) {
      await db.settle();
      return db.update((state) => {
        const account = state.session.newAccount;
        if (!account) throw signedOut();
        db.assertSavesWork();
        const data = parseRequest(CompleteProfileRequest, request);
        const student: StoredStudent = {
          id: db.newId(),
          fullName: data.fullName,
          gender: data.gender,
          phone: account.phone,
          whatsapp: data.whatsapp,
          email: account.email,
          country: data.country,
          createdAt: db.now().toISOString(),
        };
        state.students.push(student);
        state.session = { ...emptySession(), studentId: student.id };
        return toMe(student);
      });
    },

    async me() {
      await db.settle();
      return toMe(currentStudent(db.read()));
    },

    async signOut() {
      await db.settle();
      db.update((state) => {
        state.session = emptySession();
      });
    },

    async learning() {
      await db.settle();
      const state = db.read();
      const student = currentStudent(state);
      const classes = learnerClasses(state, student.id);
      const courses = state.enrolments
        .filter((item) => item.studentId === student.id && item.status !== 'dropped')
        .sort(newestFirst)
        .flatMap((item) => {
          const course = courseById(item.courseId);
          if (!course) return [];
          const { course: _ref, ...enrolment } = toEnrolment(item);
          return [
            {
              course,
              enrolment,
              classes: classes
                .filter((cls) => course.subjects.some((subject) => subject.id === cls.subject.id))
                .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt)),
            },
          ];
        });
      const freeClasses = classes
        .filter((cls) => cls.accessLevel === 'free')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
      return { courses, freeClasses };
    },

    async lesson(classId) {
      await db.settle();
      const state = db.read();
      const student = currentStudent(state);
      const stored = watchableClass(state, student.id, classId);
      const shown = toLearnerClass(state, student.id, stored);
      if (!shown) throw problem(404, 'CLASS_NOT_FOUND');
      // No real media exists in development, so there is nothing to play.
      return { class: shown, playback: null };
    },

    async apply(courseId) {
      await db.settle();
      return db.update((state) => {
        const student = currentStudent(state);
        db.assertSavesWork();
        const course = SAMPLE_COURSES.find((item) => item.id === courseId);
        if (!course) throw problem(404, 'COURSE_NOT_FOUND');
        if (course.audience !== 'all' && course.audience !== trackOf(student.gender)) {
          throw problem(400, LearnerProblemCode.wrongTrack);
        }
        const existing = state.enrolments.find(
          (item) =>
            item.studentId === student.id &&
            item.courseId === course.id &&
            item.status !== 'dropped',
        );
        if (existing) throw problem(409, LearnerProblemCode.alreadyEnrolled);

        const timestamp = db.now().toISOString();
        const enrolment = {
          id: db.newId(),
          studentId: student.id,
          courseId: course.id,
          // A paid seat waits for Razorpay's verified webhook (CLAUDE.md rule 5).
          status: course.isFree ? ('active' as const) : ('pending_payment' as const),
          source: course.isFree ? ('free' as const) : ('paid' as const),
          createdAt: timestamp,
          activatedAt: course.isFree ? timestamp : null,
        };
        state.enrolments.push(enrolment);
        return toEnrolment(enrolment);
      });
    },

    async askDoubt(classId, request) {
      await db.settle();
      return db.update((state) => {
        const student = currentStudent(state);
        watchableClass(state, student.id, classId);
        db.assertSavesWork();
        const data = parseRequest(AskDoubtRequest, request);
        const doubt = {
          id: db.newId(),
          classId,
          studentId: student.id,
          body: data.body,
          isAnonymous: data.isAnonymous,
          status: 'open' as const,
          createdAt: db.now().toISOString(),
          answer: null,
        };
        state.doubts.push(doubt);
        return toStudentDoubt(state, doubt);
      });
    },

    async myDoubts() {
      await db.settle();
      const state = db.read();
      const student = currentStudent(state);
      return state.doubts
        .filter((doubt) => doubt.studentId === student.id)
        .sort(newestFirst)
        .map((doubt) => toStudentDoubt(state, doubt));
    },

    async receipts() {
      await db.settle();
      const state = db.read();
      const student = currentStudent(state);
      return state.payments
        .filter((payment) => payment.studentId === student.id)
        .sort((a, b) => b.capturedAt.localeCompare(a.capturedAt))
        .map((payment) => {
          const { student: _student, ...receipt } = toAdminPayment(state, payment);
          return receipt;
        });
    },
  };
}
