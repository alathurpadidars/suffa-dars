import { beforeEach, describe, expect, it } from 'vitest';
import { createMockAdminApi } from './admin.mock';
import { createMockDb, type MockDb } from './db';
import { createMockLearnerApi } from './learner.mock';
import { MemoryStorage } from './memory-storage';
import { SAMPLE_COURSES } from './sample-data';

const [MEN_COURSE, WOMEN_COURSE, FREE_COURSE] = SAMPLE_COURSES;
if (!MEN_COURSE || !WOMEN_COURSE || !FREE_COURSE) throw new Error('Sample courses missing.');

/** A phone number no sample student has. */
const NEW_PHONE = '+971500000001';
/** Sample student 01: men's track, active in the men's course. */
const SAMPLE_PHONE = '+910000000001';

describe('learner mock', () => {
  let db: MockDb;
  const learner = () => createMockLearnerApi({ db });
  const admin = () => createMockAdminApi({ db });

  async function signIn(phone: string) {
    const sent = await learner().sendCode({ channel: 'whatsapp', phone });
    return learner().verifyCode({ challengeId: sent.challengeId, code: '123456' });
  }

  async function register(gender: 'male' | 'female') {
    expect(await signIn(NEW_PHONE)).toEqual({ result: 'needs_profile' });
    return learner().completeProfile({
      fullName: 'Sample student registered in a test',
      gender,
      country: 'AE',
      whatsapp: NEW_PHONE,
    });
  }

  beforeEach(() => {
    db = createMockDb({ storage: new MemoryStorage() });
  });

  describe('sign-in', () => {
    it('is signed out at first', async () => {
      await expect(learner().me()).rejects.toMatchObject({ status: 401, code: 'SIGNED_OUT' });
    });

    it('signs in an existing student with a code', async () => {
      const sent = await learner().sendCode({ channel: 'sms', phone: SAMPLE_PHONE });
      expect(sent.sentTo).toBe('•••• 0001');
      expect(await learner().verifyCode({ challengeId: sent.challengeId, code: '000000' })).toEqual(
        { result: 'signed_in' },
      );
      expect((await learner().me()).fullName).toBe('Sample student 01');
    });

    it('refuses a code for another challenge', async () => {
      await learner().sendCode({ channel: 'whatsapp', phone: SAMPLE_PHONE });
      await expect(
        learner().verifyCode({ challengeId: 'not-the-challenge', code: '123456' }),
      ).rejects.toMatchObject({ status: 400, code: 'CODE_INVALID' });
    });

    it('registers a new student, who then appears in admin', async () => {
      const me = await register('female');
      expect(me).toMatchObject({ track: 'women', phone: NEW_PHONE, country: 'AE' });
      const students = await admin().listStudents();
      expect(students.some((student) => student.id === me.id)).toBe(true);
    });

    it('signs out', async () => {
      await signIn(SAMPLE_PHONE);
      await learner().signOut();
      await expect(learner().me()).rejects.toMatchObject({ status: 401 });
    });
  });

  describe('courses', () => {
    it("keeps men's and women's courses apart", async () => {
      await register('female');
      await expect(learner().apply(MEN_COURSE.id)).rejects.toMatchObject({ code: 'WRONG_TRACK' });
    });

    it('joins a free course at once', async () => {
      await register('male');
      expect(await learner().apply(FREE_COURSE.id)).toMatchObject({
        status: 'active',
        source: 'free',
      });
      await expect(learner().apply(FREE_COURSE.id)).rejects.toMatchObject({
        status: 409,
        code: 'ALREADY_ENROLLED',
      });
    });

    it('leaves a paid course waiting for payment, never paid from the browser', async () => {
      await register('male');
      const enrolment = await learner().apply(MEN_COURSE.id);
      expect(enrolment).toMatchObject({ status: 'pending_payment', activatedAt: null });
      const learning = await learner().learning();
      const course = learning.courses.find((item) => item.course.id === MEN_COURSE.id);
      // Until payment is confirmed, only the course's free previews open.
      const enrolledOnly = course?.classes.filter((item) => item.accessLevel === 'enrolled') ?? [];
      expect(enrolledOnly.length).toBeGreaterThan(0);
      expect(enrolledOnly.every((item) => !item.canWatch)).toBe(true);
    });
  });

  describe('classes', () => {
    it('opens free classes to every student and locks enrolled ones', async () => {
      await register('male');
      const { freeClasses, courses } = await learner().learning();
      expect(courses).toEqual([]);
      const free = freeClasses[0];
      if (!free) throw new Error('The sample data needs a free class.');
      expect((await learner().lesson(free.id)).class.canWatch).toBe(true);

      const enrolledClass = db
        .read()
        .classes.find((item) => item.status === 'published' && item.accessLevel === 'enrolled');
      if (!enrolledClass) throw new Error('The sample data needs an enrolled class.');
      await expect(learner().lesson(enrolledClass.id)).rejects.toMatchObject({
        status: 403,
        code: 'CLASS_LOCKED',
      });
    });

    it('lets an enrolled student watch their course classes', async () => {
      await signIn(SAMPLE_PHONE);
      const { courses } = await learner().learning();
      const mine = courses.find((item) => item.course.id === MEN_COURSE.id);
      expect(mine?.classes.length).toBeGreaterThan(0);
      expect(mine?.classes.every((item) => item.canWatch)).toBe(true);
    });
  });

  describe('doubts', () => {
    it('reaches admin, and the answer comes back to the student', async () => {
      await register('male');
      const free = (await learner().learning()).freeClasses[0];
      if (!free) throw new Error('The sample data needs a free class.');

      const asked = await learner().askDoubt(free.id, {
        body: 'Sample doubt asked in a test.',
        isAnonymous: false,
      });
      const seen = await admin().getDoubt(asked.id);
      expect(seen.askedBy?.fullName).toBe('Sample student registered in a test');

      await admin().answerDoubt(asked.id, { body: 'Placeholder answer for a test.' });
      const [mine] = await learner().myDoubts();
      expect(mine).toMatchObject({ id: asked.id, status: 'answered' });
      expect(mine?.answer?.body).toBe('Placeholder answer for a test.');
    });

    it('hides the name of an anonymous asker from staff', async () => {
      await register('male');
      const free = (await learner().learning()).freeClasses[0];
      if (!free) throw new Error('The sample data needs a free class.');
      const asked = await learner().askDoubt(free.id, {
        body: 'Sample anonymous doubt.',
        isAnonymous: true,
      });
      expect((await admin().getDoubt(asked.id)).askedBy).toBeNull();
    });

    it('refuses doubts on a class the student cannot watch', async () => {
      await register('male');
      const enrolledClass = db
        .read()
        .classes.find((item) => item.status === 'published' && item.accessLevel === 'enrolled');
      if (!enrolledClass) throw new Error('The sample data needs an enrolled class.');
      await expect(
        learner().askDoubt(enrolledClass.id, { body: 'Sample doubt.', isAnonymous: false }),
      ).rejects.toMatchObject({ status: 403 });
    });
  });
});
