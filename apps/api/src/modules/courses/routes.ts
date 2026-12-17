import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { requestLocale } from '../../core/locale';
import { Course, CourseParams, ListCoursesResponse } from './schemas';
import { getCourse, listCourses } from './service';

/** Public and the same for everyone, so browsers and proxies may keep it for a minute. */
const CACHE = 'public, max-age=60';

export const courseRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/v1/courses',
    {
      schema: {
        tags: ['courses'],
        summary: 'Published courses, with their subjects and plans',
        response: { 200: ListCoursesResponse },
      },
    },
    async (request, reply) => {
      reply.header('cache-control', CACHE).header('vary', 'accept-language');
      return { items: await listCourses(app.db, requestLocale(request)) };
    },
  );

  app.get(
    '/v1/courses/:code',
    {
      schema: {
        tags: ['courses'],
        summary: 'One published course',
        params: CourseParams,
        response: { 200: Course, 404: Problem },
      },
    },
    async (request, reply) => {
      const course = await getCourse(app.db, request.params.code, requestLocale(request));
      reply.header('cache-control', CACHE).header('vary', 'accept-language');
      return course;
    },
  );
};
