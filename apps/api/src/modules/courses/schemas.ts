// The courses module's request and response schemas. The shapes live in
// packages/contracts so the website and the Android app use the same ones.
import { z } from 'zod';

export {
  CatalogueProblemCode as CourseProblemCode,
  Course,
  ListCoursesResponse,
  Plan,
} from '@suffa/contracts/catalogue';

export const CourseParams = z.object({
  /** Any text up to 64 characters; an unknown code answers 404, not 400. */
  code: z.string().max(64),
});
