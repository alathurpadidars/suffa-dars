import type { FastifyPluginAsync } from 'fastify';
import { auditRoutes } from './routes';

/** The audit module: staff read the audit log (README.md). Lines are written with core/audit.ts. */
export const auditModule: FastifyPluginAsync = async (app) => {
  await app.register(auditRoutes);
};
