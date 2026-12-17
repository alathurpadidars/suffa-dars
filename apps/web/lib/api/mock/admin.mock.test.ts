import { AdminPermission } from '@suffa/contracts/admin';
import type { CreateStudentRequest } from '@suffa/contracts/students';
import { beforeEach, describe, expect, it } from 'vitest';
import { createMockAdminApi } from './admin.mock';
import { createMockDb, type MockDb, mockControls } from './db';
import { MemoryStorage } from './memory-storage';
import { SAMPLE_COURSES } from './sample-data';

const [MEN_COURSE, WOMEN_COURSE] = SAMPLE_COURSES;
if (!MEN_COURSE || !WOMEN_COURSE) throw new Error('The sample data needs both track courses.');

const newStudent: CreateStudentRequest = {
  fullName: 'Sample student added in a test',
  gender: 'male',
  phone: '+910000000999',
  whatsapp: null,
  email: null,
  country: 'IN',
  courseId: null,
  source: 'manual',
};

describe('admin mock', () => {
  let db: MockDb;
  const api = () => createMockAdminApi({ db });

  beforeEach(() => {
    db = createMockDb({
      storage: new MemoryStorage(),
      now: () => new Date('2026-12-17T09:00:00Z'),
    });
  });

  // CLAUDE.md rule 6: women's-track data is visible only to permitted staff.
  describe("women's-track privacy", () => {
    it('shows both tracks to staff with women_track.view', async () => {
      const students = await api().listStudents();
      expect(students.some((student) => student.track === 'women')).toBe(true);
      expect((await api().me()).permissions).toContain(AdminPermission.womenTrackView);
      expect((await api().getOverview()).students.women).toBeGreaterThan(0);
    });

    it("hides every women's-track record from staff without it", async () => {
      const everyone = await api().listStudents();
      const woman = everyone.find((student) => student.track === 'women');
      const womenDoubt = (await api().listDoubts()).find((doubt) => doubt.track === 'women');
      if (!woman || !womenDoubt) throw new Error("The sample data needs women's-track records.");

      mockControls(db).setStaffCanSeeWomenTrack(false);
      const admin = api();

      expect((await admin.me()).permissions).not.toContain(AdminPermission.womenTrackView);
      const students = await admin.listStudents();
      expect(students.length).toBeGreaterThan(0);
      expect(students.every((student) => student.track === 'men')).toBe(true);
      expect((await admin.listPayments()).every((item) => item.student.track === 'men')).toBe(true);
      expect((await admin.listDoubts()).every((doubt) => doubt.track === 'men')).toBe(true);

      const overview = await admin.getOverview();
      expect(overview.students.women).toBeNull();
      expect(overview.students.total).toBe(students.length);

      // 404, not 403: a hidden record must not even be known to exist.
      await expect(admin.getStudent(woman.id)).rejects.toMatchObject({ status: 404 });
      await expect(admin.getDoubt(womenDoubt.id)).rejects.toMatchObject({ status: 404 });
      await expect(admin.answerDoubt(womenDoubt.id, { body: 'Placeholder' })).rejects.toMatchObject(
        {
          status: 404,
        },
      );
      await expect(
        admin.createStudent({ ...newStudent, gender: 'female', phone: '+910000000998' }),
      ).rejects.toMatchObject({ status: 403 });
    });
  });

  describe('adding a student', () => {
    it('adds a student, who then counts in the overview', async () => {
      const before = (await api().getOverview()).students.total;
      const created = await api().createStudent(newStudent);
      expect(created).toMatchObject({
        fullName: newStudent.fullName,
        track: 'men',
        enrolments: [],
      });
      expect((await api().getOverview()).students.total).toBe(before + 1);
      expect(await api().getStudent(created.id)).toEqual(created);
    });

    it('enrols them at once when a course is chosen', async () => {
      const created = await api().createStudent({
        ...newStudent,
        courseId: MEN_COURSE.id,
        source: 'scholarship',
      });
      expect(created.enrolments).toMatchObject([
        { course: { id: MEN_COURSE.id }, status: 'active', source: 'scholarship' },
      ]);
    });

    it('refuses a phone number that is already registered', async () => {
      await api().createStudent(newStudent);
      await expect(api().createStudent(newStudent)).rejects.toMatchObject({
        status: 409,
        fieldErrors: [{ field: 'phone', code: 'taken' }],
      });
    });

    it('refuses a course for the other track', async () => {
      await expect(
        api().createStudent({ ...newStudent, courseId: WOMEN_COURSE.id }),
      ).rejects.toMatchObject({
        status: 400,
        fieldErrors: [{ field: 'courseId', code: 'wrong_track' }],
      });
    });

    it('checks the request like the API does', async () => {
      await expect(
        api().createStudent({ ...newStudent, fullName: ' ', phone: '98765' }),
      ).rejects.toMatchObject({
        status: 400,
        code: 'VALIDATION_FAILED',
        fieldErrors: [
          { field: 'fullName', code: 'required' },
          { field: 'phone', code: 'invalid_phone' },
        ],
      });
    });
  });

  it('answers a doubt and counts it as answered', async () => {
    const open = (await api().listDoubts()).find((doubt) => doubt.status === 'open');
    if (!open) throw new Error('The sample data needs an open doubt.');
    const before = (await api().getOverview()).doubts.open;

    const answered = await api().answerDoubt(open.id, { body: 'Placeholder answer for a test.' });
    expect(answered.status).toBe('answered');
    expect(answered.answer?.body).toBe('Placeholder answer for a test.');
    expect((await api().getOverview()).doubts.open).toBe(before - 1);
  });

  it('lists payments newest first, in integer paise', async () => {
    const payments = await api().listPayments();
    expect(payments.length).toBeGreaterThan(0);
    for (const payment of payments) expect(Number.isInteger(payment.amountMinor)).toBe(true);
    const times = payments.map((payment) => payment.capturedAt);
    expect(times).toEqual([...times].sort().reverse());
  });
});
