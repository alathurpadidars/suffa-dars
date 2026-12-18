import type { FastifyPluginAsync } from 'fastify';
import { enrolmentRoutes } from './routes';

/** The enrolments module: a student's place in a batch, with a package and a plan (README.md). */
export const enrolmentsModule: FastifyPluginAsync = async (app) => {
  await app.register(enrolmentRoutes);
};

// What other modules may use. They never query the enrolment tables themselves.
export { accessUntilAfterPayment } from './access';
export type { EnrolmentActivated } from './events';
export {
  applyConfirmedPayment,
  type EnrolmentToPay,
  getEnrolmentFacts,
  getEnrolmentToPay,
} from './service';
