// The subject colours of the approved prototypes (design/prototypes): the subject badges
// on the course pages. Keyed by the catalogue API's subject code ("FIQH"). A colour, not
// data: which subjects exist comes from the API.

const COLOURS: Readonly<Record<string, string>> = {
  FIQH: '#0859df',
  // #157a58 rather than the prototype's #178a63, so white text on it passes 4.5 : 1.
  TASAWWUF: '#157a58',
  TAHSEEN: '#0e7490',
  QASAS: '#6d4ae0',
};

/** The subject's colour, or the brand blue for a subject the prototypes do not colour. */
export function subjectColour(code: string): string {
  return COLOURS[code.toUpperCase()] ?? '#0859df';
}
