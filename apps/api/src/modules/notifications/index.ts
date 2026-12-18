import type { FastifyPluginAsync } from 'fastify';
import { sendReceipt, sendWelcome } from './service';

/**
 * The notifications module: the receipt and welcome emails (README.md). It has
 * no endpoints; it listens to other modules' events.
 */
export const notificationsModule: FastifyPluginAsync = async (app) => {
  app.events.on('payment.confirmed', async (event) => {
    await sendReceipt(app.db, app.email, event);
    if (event.activated) await sendWelcome(app.db, app.email, event);
  });
  app.events.on('enrolment.activated', async (event) => {
    await sendWelcome(app.db, app.email, event);
  });
};
