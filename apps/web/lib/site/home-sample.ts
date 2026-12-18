import type { StaticImageData } from 'next/image';
import fiqh from '@/assets/covers/fiqh.jpg';
import qasas from '@/assets/covers/qasas.jpg';
import tahseen from '@/assets/covers/tahseen.jpg';
import tasawwuf from '@/assets/covers/tasawwuf.jpg';

// What the home page needs that GET /v1/courses does not serve (#99): the subject
// colours and covers of the approved website prototype, and the sample timetable.
// Fees, subjects, free courses and the first class day come from the API
// (lib/site/home-catalogue.ts).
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

/** The two free courses of the design, shown until GET /v1/courses answers (#99). */
export const FREE_COURSES = [
  { id: 'tahseen', kind: 'video' },
  { id: 'qasas', kind: 'audio' },
] as const satisfies readonly { id: SubjectId; kind: 'video' | 'audio' }[];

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
