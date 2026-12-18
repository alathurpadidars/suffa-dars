import type { Course } from '@suffa/contracts/catalogue';
import type { Gender } from '@suffa/contracts/common';
import type { SubjectOption } from '@suffa/contracts/curriculum';
import type { DoubtAnswer, DoubtStatus } from '@suffa/contracts/doubts';
import type { AdminClass } from '@suffa/contracts/media';
import type { PaymentMethod, PaymentStatus } from '@suffa/contracts/payments';
import type { EnrolmentSource, EnrolmentStatus } from '@suffa/contracts/students';
import { COURSES, SUBJECTS } from '@suffa/db/catalogue';

// ---------------------------------------------------------------------------
// DEVELOPMENT SAMPLE DATA for the mock API.
//
// - The catalogue (courses, subjects, fee plans, first class day) is NOT typed
//   here: it is built from the database seed (`@suffa/db/catalogue`, decision log
//   D-02, D-04), so sample mode shows the same codes, subjects and prices as the
//   real API. Change the catalogue only in packages/db/src/seed/courses.ts.
// - Everything else (classes, people, payments, doubts) is made up, and every
//   title starts with "Sample".
// - People are "Sample student NN", with phone numbers +91 00000 000NN that cannot
//   belong to anyone. No real personal data (AGENTS.md rule 3).
// - Doubts and answers are neutral placeholders, never academic content (rule 1).
// - Sample payments use a placeholder of ₹1.00.
// ---------------------------------------------------------------------------

const id = (group: string, n: number) =>
  `019b2c4e-0000-7000-8000-${group}${String(n).padStart(11, '0')}`;

/** The seed's subjects, with stable made-up ids. English titles, as the API gives for `en`. */
export const SAMPLE_SUBJECTS: readonly SubjectOption[] = SUBJECTS.map((subject, index) => ({
  id: id('c', index + 1),
  code: subject.code,
  title: subject.titleEn,
}));

const subjectByCode = (code: string): SubjectOption => {
  const found = SAMPLE_SUBJECTS.find((subject) => subject.code === code);
  if (!found) throw new Error(`Subject ${code} is not in the seed`);
  return found;
};
const FIQH = subjectByCode('FIQH');
const TASAWWUF = subjectByCode('TASAWWUF');
const TAHSEEN = subjectByCode('TAHSEEN');
const QASAS = subjectByCode('QASAS');

/** "1 year", formatted the way the API does (apps/api courses service). */
const yearsText = (count: number) =>
  new Intl.NumberFormat('en', { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(count);

/** Placeholder for every sample payment. */
export const SAMPLE_PAYMENT_MINOR = 100;

/** The seed's courses, shaped as `GET /v1/courses` returns them (apps/api courses service). */
export const SAMPLE_COURSES: readonly Course[] = COURSES.map((course, index) => {
  const plans: Course['plans'] = course.plans.map((plan, n) => ({
    id: id('d', (index + 1) * 10 + n),
    months: plan.months,
    priceMinor: plan.priceMinor,
    listPriceMinor: plan.listPriceMinor,
    currency: 'INR',
  }));
  const fullYear = plans.find((plan) => plan.months === 12);
  return {
    id: id('b', index + 1),
    code: course.code,
    title: course.titleEn,
    summary: null,
    audience: course.audience,
    isFree: course.isFree,
    format: course.format,
    feeMinor: course.isFree ? 0 : (fullYear?.priceMinor ?? null),
    currency: 'INR',
    plans,
    startsOn: course.batches[0]?.startsOn ?? null,
    durationYears: course.durationYears,
    durationText: course.durationYears === null ? null : yearsText(course.durationYears),
    subjects: course.subjects.map((subject) => subjectByCode(subject.code)),
  };
});

const courseByCode = (code: string): Course => {
  const found = SAMPLE_COURSES.find((course) => course.code === code);
  if (!found) throw new Error(`Course ${code} is not in the seed`);
  return found;
};

/** A class as the mock stores it: the subject is kept as an id and joined on read. */
export type StoredClass = Omit<AdminClass, 'subject'> & { subjectId: string | null };

export type StoredStudent = {
  id: string;
  fullName: string;
  gender: Gender;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  country: string;
  createdAt: string;
};

export type StoredEnrolment = {
  id: string;
  studentId: string;
  courseId: string;
  status: EnrolmentStatus;
  source: EnrolmentSource;
  createdAt: string;
  activatedAt: string | null;
};

export type StoredPayment = {
  id: string;
  studentId: string;
  courseId: string;
  amountMinor: number;
  method: PaymentMethod;
  status: PaymentStatus;
  capturedAt: string;
  receiptNo: string;
};

export type StoredDoubt = {
  id: string;
  classId: string;
  studentId: string;
  body: string;
  isAnonymous: boolean;
  status: DoubtStatus;
  createdAt: string;
  answer: DoubtAnswer | null;
};

export type SampleData = {
  classes: StoredClass[];
  students: StoredStudent[];
  enrolments: StoredEnrolment[];
  payments: StoredPayment[];
  doubts: StoredDoubt[];
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function sampleData(now: Date): SampleData {
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const menCourse = courseByCode('men');
  const womenCourse = courseByCode('women');
  const freeCourse = courseByCode('tahseen');

  const cls = (
    n: number,
    title: string,
    subject: SubjectOption | null,
    rest: Partial<StoredClass> & Pick<StoredClass, 'status'>,
  ): StoredClass => ({
    id: id('a', n),
    title,
    subjectId: subject?.id ?? null,
    mediaType: 'video',
    mediaRef: null,
    thumbnailRef: null,
    accessLevel: null,
    publishedAt: null,
    createdAt: ago(30 * DAY),
    updatedAt: ago(10 * DAY),
    ...rest,
  });

  const classes: StoredClass[] = [
    cls(1, 'Sample: draft with a title only', null, {
      status: 'draft',
      createdAt: ago(30 * MINUTE),
      updatedAt: ago(20 * MINUTE),
    }),
    cls(2, "Sample: Tahseen al-Qira'ah class 1", TAHSEEN, {
      status: 'draft',
      accessLevel: 'free',
      createdAt: ago(4 * HOUR),
      updatedAt: ago(75 * MINUTE),
    }),
    cls(3, 'Sample: Tasawwuf class 1 (audio)', TASAWWUF, {
      status: 'published',
      mediaType: 'audio',
      mediaRef: 'audio/sample/tasawwuf-class-01.m4a',
      thumbnailRef: 'images/sample/tasawwuf-class-01.webp',
      accessLevel: 'enrolled',
      publishedAt: ago(5 * HOUR),
      createdAt: ago(26 * HOUR),
      updatedAt: ago(5 * HOUR),
    }),
    cls(4, 'Sample: Fiqh class 1 (free preview)', FIQH, {
      status: 'published',
      mediaRef: '00000000000000000000000000000001',
      accessLevel: 'free',
      publishedAt: ago(2 * DAY),
      createdAt: ago(3 * DAY),
      updatedAt: ago(2 * DAY),
    }),
    cls(5, 'Sample: Fiqh class 2', FIQH, {
      status: 'published',
      mediaRef: '00000000000000000000000000000002',
      accessLevel: 'enrolled',
      publishedAt: ago(DAY),
      createdAt: ago(2 * DAY),
      updatedAt: ago(DAY),
    }),
    cls(6, 'Sample: Qasas al-Nabiyyin, part 1 (audio)', QASAS, {
      status: 'published',
      mediaType: 'audio',
      mediaRef: 'audio/sample/qasas-01.m4a',
      accessLevel: 'free',
      publishedAt: ago(6 * DAY),
      createdAt: ago(7 * DAY),
      updatedAt: ago(6 * DAY),
    }),
    cls(7, 'Sample: Qasas al-Nabiyyin, part 2 (audio)', QASAS, {
      status: 'published',
      mediaType: 'audio',
      mediaRef: 'audio/sample/qasas-02.m4a',
      accessLevel: 'free',
      publishedAt: ago(4 * DAY),
      createdAt: ago(5 * DAY),
      updatedAt: ago(4 * DAY),
    }),
  ];

  const people: [Gender, string, number][] = [
    ['male', 'AE', 40],
    ['male', 'SA', 35],
    ['female', 'IN', 30],
    ['male', 'IN', 21],
    ['female', 'QA', 18],
    ['male', 'GB', 9],
    ['female', 'IN', 6],
    ['male', 'OM', 2],
  ];
  const students: StoredStudent[] = people.map(([gender, country, days], index) => {
    const n = String(index + 1).padStart(2, '0');
    return {
      id: id('d', index + 1),
      fullName: `Sample student ${n}`,
      gender,
      phone: `+9100000000${n}`,
      whatsapp: index % 3 === 0 ? null : `+9100000000${n}`,
      email: index === 5 ? `sample.student${n}@example.com` : null,
      country,
      createdAt: ago(days * DAY),
    };
  });
  const student = (n: number) => students[n - 1]?.id ?? '';

  type EnrolmentSeed = [number, Course, EnrolmentStatus, EnrolmentSource, number];
  const enrolmentSeeds: EnrolmentSeed[] = [
    [1, menCourse, 'active', 'paid', 39],
    [2, menCourse, 'active', 'paid', 34],
    [3, womenCourse, 'active', 'paid', 29],
    [4, menCourse, 'active', 'manual', 20],
    [5, womenCourse, 'active', 'scholarship', 17],
    [6, menCourse, 'pending_payment', 'paid', 8],
    [7, freeCourse, 'active', 'free', 5],
  ];
  const enrolments: StoredEnrolment[] = enrolmentSeeds.map(
    ([n, course, status, source, days], index) => ({
      id: id('e', index + 1),
      studentId: student(n),
      courseId: course.id,
      status,
      source,
      createdAt: ago(days * DAY),
      activatedAt: status === 'active' ? ago(days * DAY - HOUR) : null,
    }),
  );

  const methods: PaymentMethod[] = ['upi', 'card', 'upi'];
  const payments: StoredPayment[] = [1, 2, 3].map((n, index) => ({
    id: id('f', n),
    studentId: student(n),
    courseId: (n === 3 ? womenCourse : menCourse).id,
    amountMinor: SAMPLE_PAYMENT_MINOR,
    method: methods[index] ?? 'upi',
    status: 'captured',
    capturedAt: ago((enrolmentSeeds[index]?.[4] ?? 1) * DAY - HOUR),
    receiptNo: `SAMPLE-${String(n).padStart(4, '0')}`,
  }));

  const doubts: StoredDoubt[] = [
    {
      id: id('9', 1),
      classId: id('a', 5),
      studentId: student(1),
      body: 'Sample doubt: the video stops after 12 minutes on my phone. Is the full class uploaded?',
      isAnonymous: false,
      status: 'open',
      createdAt: ago(3 * HOUR),
      answer: null,
    },
    {
      id: id('9', 2),
      classId: id('a', 3),
      studentId: student(3),
      body: "Sample doubt (placeholder). A women's-track student's question about this class.",
      isAnonymous: false,
      status: 'open',
      createdAt: ago(9 * HOUR),
      answer: null,
    },
    {
      id: id('9', 3),
      classId: id('a', 4),
      studentId: student(2),
      body: 'Sample doubt: where can I find the notes for this class?',
      isAnonymous: true,
      status: 'open',
      createdAt: ago(DAY),
      answer: null,
    },
    {
      id: id('9', 4),
      classId: id('a', 4),
      studentId: student(4),
      body: 'Sample doubt: can I listen to this class without the video, to save mobile data?',
      isAnonymous: false,
      status: 'answered',
      createdAt: ago(2 * DAY),
      answer: {
        body: 'Sample answer (placeholder). Real answers come only from the teachers.',
        answeredBy: 'Sample teacher',
        answeredAt: ago(DAY + 4 * HOUR),
      },
    },
  ];

  return { classes, students, enrolments, payments, doubts };
}
