import { readFileSync } from 'node:fs';
import { parseCsv } from './csv';

/** Where the academic team's lesson lists live (docs/academics/README.md). */
export const CURRICULUM_FOLDER = new URL('../../../../docs/academics/data/', import.meta.url);

export type LessonRow = {
  number: number;
  kind: 'teaching' | 'revision' | 'special';
  titleAr: string;
  titleMl: string;
  titleEn: string | null;
  referenceType: 'bab' | 'surah' | 'hadith' | null;
  referenceValue: string | null;
};

const KINDS = new Set(['teaching', 'revision', 'special']);
const REFERENCE_TYPES = new Set(['bab', 'surah', 'hadith']);

/**
 * Reads one lesson list (columns in docs/academics/README.md, "CSV format")
 * and checks it the way the curriculum-import skill asks: numbers 1, 2, 3 …
 * without gaps, a known kind, and an Arabic and a Malayalam title on every row.
 */
export function readLessons(fileName: string, folder: URL = CURRICULUM_FOLDER): LessonRow[] {
  const rows = parseCsv(readFileSync(new URL(fileName, folder), 'utf8'));
  return rows.map((row, index) => {
    const where = `${fileName}, row ${index + 2}`;
    const number = Number(row.module_no);
    if (number !== index + 1) throw new Error(`${where}: module_no should be ${index + 1}`);
    if (!KINDS.has(row.kind ?? '')) throw new Error(`${where}: unknown kind "${row.kind}"`);
    const referenceType = row.reference_type || null;
    if (referenceType !== null && !REFERENCE_TYPES.has(referenceType)) {
      throw new Error(`${where}: unknown reference_type "${referenceType}"`);
    }
    const referenceValue = row.reference_value?.trim() || null;
    if ((referenceType === null) !== (referenceValue === null)) {
      throw new Error(`${where}: reference_type and reference_value go together`);
    }
    const titleAr = row.title_ar?.trim();
    const titleMl = row.title_ml?.trim();
    if (!titleAr || !titleMl) throw new Error(`${where}: title_ar and title_ml are required`);
    return {
      number,
      kind: row.kind as LessonRow['kind'],
      titleAr,
      titleMl,
      titleEn: row.title_en?.trim() || null,
      referenceType: referenceType as LessonRow['referenceType'],
      referenceValue,
    };
  });
}
