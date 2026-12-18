import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requestLocale } from '../../core/locale';
import { mediaEvents } from './events';
import { AdminLessonList, RecordingUpload, StartRecordingRequest } from './schemas';
import { listSubjectLessons, type MediaDeps, startRecording } from './service';

export const mediaRoutes: FastifyPluginAsyncZod = async (app) => {
  const deps: MediaDeps = {
    db: app.db,
    video: app.video,
    onReady: (event) => app.events.emit(mediaEvents.ready, event),
  };

  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
    reply.header('vary', 'Accept-Language');
  });

  app.get(
    '/v1/admin/subjects/:subjectId/lessons',
    {
      schema: {
        tags: ['media'],
        summary: "Staff: a subject's lessons with their recordings (media.upload)",
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        params: z.object({ subjectId: z.uuid() }),
        response: { 200: AdminLessonList, 400: Problem, 401: Problem, 403: Problem, 404: Problem },
      },
    },
    async (request) =>
      listSubjectLessons(deps, request.user, request.params.subjectId, requestLocale(request)),
  );

  app.post(
    '/v1/admin/lessons/:lessonId/recordings',
    {
      schema: {
        tags: ['media'],
        summary: "Staff: start uploading a lesson's video or audio (media.upload)",
        security: [{ firebaseIdToken: [] }, { sessionCookie: [] }],
        params: z.object({ lessonId: z.uuid() }),
        body: StartRecordingRequest,
        response: { 201: RecordingUpload, 400: Problem, 401: Problem, 403: Problem, 404: Problem },
      },
    },
    async (request, reply) => {
      const result = await startRecording(
        deps,
        request.user,
        request.params.lessonId,
        request.body,
        { ip: request.ip, locale: requestLocale(request) },
      );
      return reply.status(201).send(result);
    },
  );
};
