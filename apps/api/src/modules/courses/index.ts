import type { FastifyPluginAsync } from 'fastify';
import { courseRoutes } from './routes';

/** The courses module: the public catalogue of courses, subjects and plans (README.md). */
export const coursesModule: FastifyPluginAsync = async (app) => {
  await app.register(courseRoutes);
};

// What other modules may use. They never query the course tables themselves.
export {
  type CourseFacts,
  getCourse,
  getCourseFacts,
  getLesson,
  getSubjectLessons,
  listCourses,
} from './service';
