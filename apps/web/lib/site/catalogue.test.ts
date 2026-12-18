import { describe, expect, it } from 'vitest';
import {
  CATALOGUE_FIXTURE,
  FREE_CLASSES_FIXTURE,
  MEN_COURSE_FIXTURE,
  QASAS_COURSE_FIXTURE,
  TAHSEEN_COURSE_FIXTURE,
  WOMEN_COURSE_FIXTURE,
} from '@/lib/test-utils/catalogue-fixtures';
import {
  classesOfCourse,
  coverCode,
  distinctSubjects,
  firstStartsOn,
  splitCatalogue,
  subjectsPerCourse,
  subjectTitles,
} from './catalogue';

describe('splitCatalogue', () => {
  it('splits by isFree and keeps the API order', () => {
    expect(splitCatalogue(CATALOGUE_FIXTURE)).toEqual({
      free: [TAHSEEN_COURSE_FIXTURE, QASAS_COURSE_FIXTURE],
      paid: [MEN_COURSE_FIXTURE, WOMEN_COURSE_FIXTURE],
    });
    expect(splitCatalogue([])).toEqual({ free: [], paid: [] });
  });
});

describe('coverCode', () => {
  it('is the first subject’s code, or empty for the plain card', () => {
    expect(coverCode(QASAS_COURSE_FIXTURE)).toBe('QASAS');
    expect(coverCode({ subjects: [] })).toBe('');
  });
});

describe('classesOfCourse', () => {
  it('keeps the classes of the course’s subjects only', () => {
    expect(classesOfCourse(FREE_CLASSES_FIXTURE, TAHSEEN_COURSE_FIXTURE)).toEqual(
      FREE_CLASSES_FIXTURE,
    );
    expect(classesOfCourse(FREE_CLASSES_FIXTURE, QASAS_COURSE_FIXTURE)).toEqual([]);
  });
});

describe('subjectTitles', () => {
  it('names each subject once', () => {
    expect(subjectTitles([MEN_COURSE_FIXTURE, WOMEN_COURSE_FIXTURE])).toEqual(['Fiqh', 'Tasawwuf']);
  });
});

describe('distinctSubjects', () => {
  it('keeps each subject once, with its code, in first-seen order', () => {
    expect(
      distinctSubjects([MEN_COURSE_FIXTURE, WOMEN_COURSE_FIXTURE, TAHSEEN_COURSE_FIXTURE]).map(
        (subject) => subject.code,
      ),
    ).toEqual(['FIQH', 'TASAWWUF', 'TAHSEEN']);
    expect(distinctSubjects([])).toEqual([]);
  });
});

describe('subjectsPerCourse', () => {
  it('counts the subjects when every course has as many', () => {
    expect(subjectsPerCourse([MEN_COURSE_FIXTURE, WOMEN_COURSE_FIXTURE])).toBe(2);
  });

  it('is null when the counts differ, or there is nothing to count', () => {
    expect(subjectsPerCourse([MEN_COURSE_FIXTURE, TAHSEEN_COURSE_FIXTURE])).toBeNull();
    expect(subjectsPerCourse([{ ...MEN_COURSE_FIXTURE, subjects: [] }])).toBeNull();
    expect(subjectsPerCourse([])).toBeNull();
  });
});

describe('firstStartsOn', () => {
  it('finds the earliest first class day, skipping courses without one', () => {
    expect(
      firstStartsOn([{ startsOn: '2027-03-01' }, { startsOn: null }, { startsOn: '2027-02-08' }]),
    ).toBe('2027-02-08');
    expect(firstStartsOn([TAHSEEN_COURSE_FIXTURE])).toBeNull();
  });
});
