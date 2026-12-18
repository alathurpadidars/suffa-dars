// The courses, subjects and plans of the first batch, as the project lead
// decided them (docs/decision-log.md D-02, D-04, D-05). Names in Malayalam come
// from packages/i18n; names in Arabic from docs/academics (the academic team's
// PDFs). Nothing here is written by us: a missing text stays null with a
// TODO for the academic team (AGENTS.md rules 1 and 2).

export type SeedSubject = {
  code: string;
  titleEn: string;
  titleMl: string | null;
  titleAr: string | null;
  kitabTitleEn: string | null;
  kitabTitleAr: string | null;
  /** Lesson list in docs/academics/data, if the academic team has sent one. */
  lessonsFile: string | null;
};

export const SUBJECTS = [
  {
    code: 'FIQH',
    titleEn: 'Fiqh',
    titleMl: 'ഫിഖ്ഹ്',
    titleAr: 'علم الفقه',
    kitabTitleEn: 'Kitab al-Mutafarrid',
    kitabTitleAr: 'كتاب المتفرد',
    lessonsFile: 'year1-fiqh-al-mutafarrid.csv',
  },
  {
    code: 'TASAWWUF',
    titleEn: 'Tasawwuf',
    titleMl: 'തസവ്വുഫ്',
    titleAr: 'علم التصوّف',
    kitabTitleEn: "al-Arba'in al-Nawawiyya",
    kitabTitleAr: 'الأربعون النووية',
    lessonsFile: 'year1-tasawwuf-arbaeen-nawawi.csv',
  },
  {
    code: 'TAHSEEN',
    titleEn: "Tahseen al-Qira'ah",
    titleMl: 'തഹ്സീനുൽ ഖിറാഅ',
    titleAr: 'تحسين القراءة',
    kitabTitleEn: null,
    kitabTitleAr: 'سورة الفاتحة وقصار السور',
    lessonsFile: 'year1-tahseen-al-qiraah.csv',
  },
  {
    code: 'QASAS',
    titleEn: 'Qasas al-Nabiyyin',
    titleMl: 'ഖസസുന്നബിയ്യീൻ',
    // TODO(academic): the Arabic title and the list of parts of the audiobook.
    titleAr: null,
    kitabTitleEn: null,
    kitabTitleAr: null,
    lessonsFile: null,
  },
] as const satisfies readonly SeedSubject[];

export type SubjectCode = (typeof SUBJECTS)[number]['code'];

export type SeedPlan = { months: number; priceMinor: number; listPriceMinor: number };

/**
 * D-04: per course, the same whatever subjects are chosen. In paise.
 * TODO(lead): tax (GST) treatment, after the CA's advice. The price in the
 * Android app (Google Play billing) is still open (D-03).
 */
export const STANDARD_PLANS = [
  { months: 3, priceMinor: 50000, listPriceMinor: 50000 },
  { months: 6, priceMinor: 89900, listPriceMinor: 100000 },
  { months: 12, priceMinor: 169900, listPriceMinor: 200000 },
] as const satisfies readonly SeedPlan[];

export type SeedCourse = {
  code: string;
  titleEn: string;
  titleMl: string | null;
  titleAr: string | null;
  audience: 'men' | 'women' | 'all';
  isFree: boolean;
  format: 'video' | 'audio';
  durationYears: number | null;
  sortOrder: number;
  subjects: readonly { code: SubjectCode; yearNo: number }[];
  plans: readonly SeedPlan[];
  /** `admissions_open` lets students enrol; staff change it in the super admin later. */
  batches: readonly { code: string; startsOn: string; status: 'planned' | 'admissions_open' }[];
};

// 1 Ramadan 1448 is about 8 Feb 2027 (docs/academics/README.md).
// TODO(lead): confirm the first class day after the moon sighting is announced.
const FIRST_DAY_1448 = '2027-02-08';

export const COURSES = [
  {
    code: 'men',
    // TODO(lead): Malayalam names of the two paid courses (packages/i18n has none yet).
    titleEn: "Men's course",
    titleMl: null,
    titleAr: null,
    audience: 'men',
    isFree: false,
    format: 'video',
    durationYears: 1,
    sortOrder: 1,
    subjects: [
      { code: 'FIQH', yearNo: 1 },
      { code: 'TASAWWUF', yearNo: 1 },
    ],
    plans: STANDARD_PLANS,
    batches: [{ code: 'men-1448', startsOn: FIRST_DAY_1448, status: 'admissions_open' }],
  },
  {
    code: 'women',
    titleEn: "Women's course",
    titleMl: null,
    titleAr: null,
    audience: 'women',
    isFree: false,
    format: 'video',
    durationYears: 2,
    sortOrder: 2,
    // TODO(academic): the subjects of year 2 (Selected Surahs, Selected Hadiths
    // and Masa'il al-Nisa in the PDFs) and their lesson lists.
    subjects: [
      { code: 'FIQH', yearNo: 1 },
      { code: 'TASAWWUF', yearNo: 1 },
    ],
    plans: STANDARD_PLANS,
    batches: [{ code: 'women-1448', startsOn: FIRST_DAY_1448, status: 'admissions_open' }],
  },
  {
    code: 'tahseen',
    titleEn: "Tahseen al-Qira'ah",
    titleMl: 'തഹ്സീനുൽ ഖിറാഅ',
    titleAr: 'تحسين القراءة',
    audience: 'all',
    isFree: true,
    format: 'video',
    durationYears: null,
    sortOrder: 3,
    subjects: [{ code: 'TAHSEEN', yearNo: 1 }],
    plans: [],
    batches: [],
  },
  {
    code: 'qasas',
    titleEn: 'Qasas al-Nabiyyin',
    titleMl: 'ഖസസുന്നബിയ്യീൻ',
    titleAr: null,
    audience: 'all',
    isFree: true,
    format: 'audio',
    durationYears: null,
    sortOrder: 4,
    subjects: [{ code: 'QASAS', yearNo: 1 }],
    plans: [],
    batches: [],
  },
] as const satisfies readonly SeedCourse[];
