import type { FastifyPluginAsync } from 'fastify';
import { authRoutes } from './routes';

/** The auth module: the website's session cookie and sign-out (README.md). */
export const authModule: FastifyPluginAsync = async (app) => {
  await app.register(authRoutes);
};
