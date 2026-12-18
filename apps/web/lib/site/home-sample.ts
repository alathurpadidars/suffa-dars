import type { StaticImageData } from 'next/image';
import fiqh from '@/assets/covers/fiqh.jpg';
import qasas from '@/assets/covers/qasas.jpg';
import tahseen from '@/assets/covers/tahseen.jpg';
import tasawwuf from '@/assets/covers/tasawwuf.jpg';

// What the home page shows about the course, taken from the approved website prototype
// (design/prototypes/website). These are SAMPLES until the catalogue API serves them.
// TODO(lead): confirm against docs/01 and docs/decision-log.md (D-02): the prototype
// counts four subjects (Qasas al-Nabiyyin included) and Tahseen and Qasas as free
// courses; the curriculum docs list three subjects and Tahseen in year 1 (C3, C6).

export type SubjectId = 'fiqh' | 'tasawwuf' | 'tahseen' | 'qasas';

export const SUBJECTS: readonly {
  id: SubjectId;
  /** The subject colour of the prototypes: charts, ustad avatars, timetable. */
  colour: string;
  cover: StaticImageData;
}[] = [
  { id: 'fiqh', colour: '#0859df', cover: fiqh },
  // #157a58 rather than the prototype's #178a63, so white text on it passes 4.5 : 1.
  { id: 'tasawwuf', colour: '#157a58', cover: tasawwuf },
  { id: 'tahseen', colour: '#0e7490', cover: tahseen },
  { id: 'qasas', colour: '#6d4ae0', cover: qasas },
];

export const subjectColour = (id: SubjectId) =>
  SUBJECTS.find((subject) => subject.id === id)?.colour ?? '#0859df';
export const subjectCover = (id: SubjectId) =>
  SUBJECTS.find((subject) => subject.id === id)?.cover ?? fiqh;

/** The two free courses, with their sample lesson counts. */
export const FREE_COURSES = [
  { id: 'tahseen', kind: 'video', count: 30 },
  { id: 'qasas', kind: 'audio', count: 30 },
] as const satisfies readonly { id: SubjectId; kind: 'video' | 'audio'; count: number }[];

/**
 * First class day of batch 1448: 1 Ramadan 1448, about 8 Feb 2027 (README, status).
 * TODO(hijri): take it from packages/hijri and the batch data when they exist.
 */
export const FIRST_CLASS_DAY = { year: 2027, monthIndex: 1, day: 8 } as const;

/**
 * Fee plans of the prototype, in paise. SAMPLE PRICES: shown only with the development
 * mock, never in a production build (CLAUDE.md rule 4, open questions Q2 and K1).
 * TODO(lead): the real fees and whether plans are per 3, 6 or 12 months.
 */
export const SAMPLE_PLANS = [
  { id: 'quarter', amountMinor: 50000, regularMinor: 50000, timesAYear: 4, best: false },
  { id: 'half', amountMinor: 89900, regularMinor: 100000, timesAYear: 2, best: true },
  { id: 'year', amountMinor: 169900, regularMinor: 200000, timesAYear: 1, best: false },
] as const;

/**
 * The weekly timetable of the prototype, Monday first. SAMPLE: the real one comes from
 * the academic team. TODO(lead): docs/00 C3 decides Mon/Wed/Sat; the prototype adds
 * Qasas on Friday.
 */
export const SAMPLE_WEEK: readonly (SubjectId | null)[] = [
  'fiqh',
  null,
  'tasawwuf',
  null,
  'qasas',
  'tahseen',
  null,
];
