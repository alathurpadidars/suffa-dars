import { z } from 'zod';

// Owner: curriculum module (seat B). Status: PROPOSED.
// A subject is one kitab taught in one year of a track, e.g. Fiqh (year 1)
// (docs/06-database.md, subjects). Every recorded class belongs to one subject.
// The curriculum owner replaces this short form when GET /v1/programs lands.
//
//   GET /v1/admin/subjects  ->  ListSubjectOptionsResponse

/** A subject an admin can attach a class to. `title` is in the request's locale. */
export const SubjectOption = z.object({
  id: z.uuid(),
  /** Stable code, e.g. "FIQH" (docs/06-database.md, subjects.code). */
  code: z.string(),
  title: z.string(),
});
export type SubjectOption = z.infer<typeof SubjectOption>;

export const ListSubjectOptionsResponse = z.object({
  items: z.array(SubjectOption),
});
export type ListSubjectOptionsResponse = z.infer<typeof ListSubjectOptionsResponse>;
