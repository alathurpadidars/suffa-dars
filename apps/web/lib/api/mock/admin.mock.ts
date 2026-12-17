import { AdminPermission } from '@suffa/contracts/admin';
import { trackOf } from '@suffa/contracts/common';
import { AnswerDoubtRequest, DoubtProblemCode } from '@suffa/contracts/doubts';
import { CreateStudentRequest, StudentProblemCode } from '@suffa/contracts/students';
import type { AdminApi } from '../admin';
import { createMockDb, type MockDb, type MockOptions } from './db';
import { parseRequest, problem } from './errors';
import {
  courseById,
  newestFirst,
  staffMaySee,
  toAdminDoubt,
  toAdminPayment,
  toAdminStudent,
  trackOfStudent,
} from './joins';

// DEVELOPMENT-ONLY stand-in for the staff endpoints for students, payments and doubts.
// The development staff member has every permission; the banner can take away
// women_track.view to show (and test) the women's-track filter.

const STAFF_ID = '019b2c4e-0000-7000-8000-500000000001';

export function createMockAdminApi(options: MockOptions | { db: MockDb }): AdminApi {
  const db = 'db' in options ? options.db : createMockDb(options);

  const studentNotFound = () => problem(404, StudentProblemCode.notFound);
  const doubtNotFound = () => problem(404, DoubtProblemCode.notFound);

  /** Students this staff member may see, as stored rows. */
  const visibleStudents = () => {
    const state = db.read();
    return state.students.filter((student) => staffMaySee(state, trackOf(student.gender)));
  };

  return {
    async me() {
      await db.settle();
      const permissions: string[] = Object.values(AdminPermission).filter(
        (code) => code !== AdminPermission.womenTrackView || db.read().staffCanSeeWomenTrack,
      );
      return { id: STAFF_ID, displayName: 'Development admin', permissions };
    },

    async getOverview() {
      await db.settle();
      const state = db.read();
      const students = visibleStudents();
      const seen = new Set(students.map((student) => student.id));
      const enrolments = state.enrolments.filter((item) => seen.has(item.studentId));
      return {
        students: {
          total: students.length,
          men: students.filter((student) => student.gender === 'male').length,
          women: state.staffCanSeeWomenTrack
            ? students.filter((student) => student.gender === 'female').length
            : null,
        },
        enrolments: {
          active: enrolments.filter((item) => item.status === 'active').length,
          pendingPayment: enrolments.filter((item) => item.status === 'pending_payment').length,
        },
        payments: {
          captured: state.payments.filter(
            (item) => item.status === 'captured' && seen.has(item.studentId),
          ).length,
        },
        doubts: {
          open: state.doubts.filter(
            (item) =>
              item.status === 'open' && staffMaySee(state, trackOfStudent(state, item.studentId)),
          ).length,
        },
        classes: {
          published: state.classes.filter((item) => item.status === 'published').length,
          draft: state.classes.filter((item) => item.status === 'draft').length,
        },
      };
    },

    async listStudents() {
      await db.settle();
      const state = db.read();
      return visibleStudents()
        .sort(newestFirst)
        .map((student) => toAdminStudent(state, student));
    },

    async getStudent(studentId) {
      await db.settle();
      const found = visibleStudents().find((student) => student.id === studentId);
      // 404, not 403: staff must not learn that a hidden student exists.
      if (!found) throw studentNotFound();
      return toAdminStudent(db.read(), found);
    },

    async createStudent(request) {
      await db.settle();
      return db.update((state) => {
        db.assertSavesWork();
        const data = parseRequest(CreateStudentRequest, request);
        if (!staffMaySee(state, trackOf(data.gender))) {
          throw problem(403, 'FORBIDDEN');
        }
        if (state.students.some((student) => student.phone === data.phone)) {
          throw problem(409, StudentProblemCode.phoneTaken, [{ field: 'phone', code: 'taken' }]);
        }
        const course = data.courseId ? courseById(data.courseId) : null;
        if (data.courseId && !course) {
          throw problem(400, 'COURSE_NOT_FOUND', [{ field: 'courseId', code: 'invalid' }]);
        }
        if (course && course.audience !== 'all' && course.audience !== trackOf(data.gender)) {
          throw problem(400, StudentProblemCode.wrongTrack, [
            { field: 'courseId', code: 'wrong_track' },
          ]);
        }

        const timestamp = db.now().toISOString();
        const student = {
          id: db.newId(),
          fullName: data.fullName,
          gender: data.gender,
          phone: data.phone,
          whatsapp: data.whatsapp,
          email: data.email,
          country: data.country,
          createdAt: timestamp,
        };
        state.students.push(student);
        if (course) {
          state.enrolments.push({
            id: db.newId(),
            studentId: student.id,
            courseId: course.id,
            status: 'active',
            source: course.isFree ? 'free' : data.source,
            createdAt: timestamp,
            activatedAt: timestamp,
          });
        }
        return toAdminStudent(state, student);
      });
    },

    async listPayments() {
      await db.settle();
      const state = db.read();
      return state.payments
        .filter((payment) => staffMaySee(state, trackOfStudent(state, payment.studentId)))
        .sort((a, b) => b.capturedAt.localeCompare(a.capturedAt))
        .map((payment) => toAdminPayment(state, payment));
    },

    async listDoubts() {
      await db.settle();
      const state = db.read();
      return state.doubts
        .filter((doubt) => staffMaySee(state, trackOfStudent(state, doubt.studentId)))
        .sort(newestFirst)
        .map((doubt) => toAdminDoubt(state, doubt));
    },

    async getDoubt(doubtId) {
      await db.settle();
      const state = db.read();
      const found = state.doubts.find((doubt) => doubt.id === doubtId);
      if (!found || !staffMaySee(state, trackOfStudent(state, found.studentId))) {
        throw doubtNotFound();
      }
      return toAdminDoubt(state, found);
    },

    async answerDoubt(doubtId, request) {
      await db.settle();
      return db.update((state) => {
        db.assertSavesWork();
        const data = parseRequest(AnswerDoubtRequest, request);
        const found = state.doubts.find((doubt) => doubt.id === doubtId);
        if (!found || !staffMaySee(state, trackOfStudent(state, found.studentId))) {
          throw doubtNotFound();
        }
        found.status = 'answered';
        found.answer = {
          body: data.body,
          answeredBy: 'Development admin',
          answeredAt: db.now().toISOString(),
        };
        return toAdminDoubt(state, found);
      });
    },
  };
}
