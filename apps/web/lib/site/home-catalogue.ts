import type { Course } from '@suffa/contracts/catalogue';
import type { SubjectId } from './home-sample';

// What the home page shows from GET /v1/courses (#99): the fee plans, the
// subjects, the free courses and the first class day. Kept apart from the
// screens so it is tested. Words for each subject stay in site.home.subjects.

const KNOWN: readonly SubjectId[] = ['fiqh', 'tasawwuf', 'tahseen', 'qasas'];
const known = (code: string): SubjectId | null => {
  const id = code.toLowerCase() as SubjectId;
  return KNOWN.includes(id) ? id : null;
};

/** One fee card. `label` picks site.home.fees.plans.<label>. */
export type HomePlan = {
  id: string;
  label: 'quarter' | 'half' | 'year' | null;
  months: number;
  amountMinor: number;
  regularMinor: number;
  /** 4 for a 3-month plan, 1 for the full year. */
  timesAYear: number;
  best: boolean;
};

export type HomeCatalogue = {
  plans: HomePlan[];
  /** The full course's subjects, then the free courses: the cover cards. */
  subjects: SubjectId[];
  freeCourses: { id: SubjectId; format: Course['format'] }[];
  /** First class day of the next batch (YYYY-MM-DD), or null when not set. */
  firstClassDay: string | null;
};

const LABELS: Record<number, HomePlan['label']> = { 3: 'quarter', 6: 'half', 12: 'year' };

/**
 * The paid course the home page describes: the men's course when it is there
 * (both paid courses have the same fees, D-04), otherwise the first paid one.
 */
export function mainCourse(courses: readonly Course[]): Course | null {
  const paid = courses.filter((course) => !course.isFree);
  return paid.find((course) => course.code === 'men') ?? paid[0] ?? null;
}

export function homeCatalogue(courses: readonly Course[]): HomeCatalogue {
  const main = mainCourse(courses);
  const plans = [...(main?.plans ?? [])]
    .sort((a, b) => a.months - b.months)
    .map((plan) => ({
      id: plan.id,
      label: LABELS[plan.months] ?? null,
      months: plan.months,
      amountMinor: plan.priceMinor,
      regularMinor: plan.listPriceMinor,
      timesAYear: Math.max(1, Math.round(12 / plan.months)),
      // The prototype marks the 6-month plan as the one most students choose.
      best: plan.months === 6,
    }));
  const freeCourses = courses
    .filter((course) => course.isFree)
    .flatMap((course) => {
      const id = known(course.code);
      return id ? [{ id, format: course.format }] : [];
    });
  const subjects = [
    ...(main?.subjects ?? []).flatMap((subject) => known(subject.code) ?? []),
    ...freeCourses.map((course) => course.id),
  ];
  return {
    plans,
    subjects: [...new Set(subjects)],
    freeCourses,
    firstClassDay: main?.startsOn ?? null,
  };
}

/** Whole days from `today` to `day` (both YYYY-MM-DD, the visitor's calendar). */
export function daysUntil(day: string, today: string): number {
  return Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
}
