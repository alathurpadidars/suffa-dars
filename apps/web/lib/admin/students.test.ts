import type { AdminStudent, Enrolment } from '@suffa/contracts/students';
import { describe, expect, it } from 'vitest';
import { filterStudents, noStudentFilters } from './students';

const course = { id: '019b2c4e-0000-7000-8000-b00000000001', code: 'c', title: 'Course' };

function enrolment(status: Enrolment['status']): Enrolment {
  return {
    id: '019b2c4e-0000-7000-8000-e00000000001',
    course,
    status,
    source: 'paid',
    createdAt: '2026-12-01T00:00:00.000Z',
    activatedAt: null,
  };
}

function student(n: number, overrides: Partial<AdminStudent> = {}): AdminStudent {
  return {
    id: `019b2c4e-0000-7000-8000-d0000000000${n}`,
    fullName: `Sample student 0${n}`,
    gender: 'male',
    track: 'men',
    phone: `+91000000000${n}`,
    whatsapp: null,
    email: null,
    country: 'IN',
    createdAt: '2026-12-01T00:00:00.000Z',
    enrolments: [],
    ...overrides,
  };
}

const items = [
  student(1, { enrolments: [enrolment('active')], email: 'one@example.com' }),
  student(2, { gender: 'female', track: 'women', enrolments: [enrolment('pending_payment')] }),
  student(3),
];

const names = (list: AdminStudent[]) => list.map((item) => item.fullName);

describe('filterStudents', () => {
  it('shows everyone without filters', () => {
    expect(filterStudents(items, noStudentFilters)).toHaveLength(3);
  });

  it('finds by name, email or phone digits', () => {
    expect(names(filterStudents(items, { ...noStudentFilters, query: 'student 02' }))).toEqual([
      'Sample student 02',
    ]);
    expect(names(filterStudents(items, { ...noStudentFilters, query: 'ONE@' }))).toEqual([
      'Sample student 01',
    ]);
    expect(names(filterStudents(items, { ...noStudentFilters, query: '000 0003' }))).toEqual([
      'Sample student 03',
    ]);
  });

  it('filters by track and course state', () => {
    expect(names(filterStudents(items, { ...noStudentFilters, track: 'women' }))).toEqual([
      'Sample student 02',
    ]);
    expect(names(filterStudents(items, { ...noStudentFilters, course: 'active' }))).toEqual([
      'Sample student 01',
    ]);
    expect(names(filterStudents(items, { ...noStudentFilters, course: 'pending' }))).toEqual([
      'Sample student 02',
    ]);
    expect(names(filterStudents(items, { ...noStudentFilters, course: 'none' }))).toEqual([
      'Sample student 03',
    ]);
  });
});
