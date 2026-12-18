import type { FastifyPluginAsync } from 'fastify';
import { mediaRoutes } from './routes';

/** The media module: lesson recordings, notes and publishing (README.md). */
export const mediaModule: FastifyPluginAsync = async (app) => {
  await app.register(mediaRoutes);
};

// What other modules may use. They never query the media tables themselves.
export type { RecordingReady } from './events';
