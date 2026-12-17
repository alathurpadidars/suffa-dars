import type { FastifyPluginAsync } from 'fastify';
import { paymentRoutes } from './routes';

/** The payments module: paying for an enrolment with Razorpay on the website (README.md). */
export const paymentsModule: FastifyPluginAsync = async (app) => {
  await app.register(paymentRoutes);
};
