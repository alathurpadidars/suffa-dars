import type { FastifyPluginAsync } from 'fastify';
import { userRoutes } from './routes';

/** The users module: accounts, roles and permissions (README.md). */
export const usersModule: FastifyPluginAsync = async (app) => {
  await app.register(userRoutes);
};

// What other modules may use. They never query the users tables themselves.
export { getAccount, getContact, getEnrolmentReadiness, getPeople } from './service';
