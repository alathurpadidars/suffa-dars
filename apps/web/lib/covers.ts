import type { StaticImageData } from 'next/image';
import fiqh from '@/assets/covers/fiqh.jpg';
import qasas from '@/assets/covers/qasas.jpg';
import tahseen from '@/assets/covers/tahseen.jpg';
import tasawwuf from '@/assets/covers/tasawwuf.jpg';

// Cover art per subject, from the V12 app design. TODO(media): these are placeholders
// until the media team supplies the real covers (then they come from the API as
// thumbnailRef). Illustrations only: no text, no Quran script.
const covers: Record<string, StaticImageData> = {
  FIQH: fiqh,
  TASAWWUF: tasawwuf,
  TAHSEEN: tahseen,
  QASAS: qasas,
  FREE: qasas,
};

/** The cover for a subject code (e.g. "FIQH"), or null to draw the plain blue card. */
export function coverFor(subjectCode: string): StaticImageData | null {
  return covers[subjectCode] ?? null;
}
