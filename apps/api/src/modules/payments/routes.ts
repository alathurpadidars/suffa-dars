import { Problem } from '@suffa/contracts/problem';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { ApiProblem } from '../../core/errors';
import { requestLocale } from '../../core/locale';
import {
  CheckoutResultRequest,
  ListPaymentsResponse,
  ListStaffPaymentsQuery,
  Payment,
  StaffPayment,
  StaffPaymentPage,
  StartPaymentResponse,
} from './schemas';
import {
  checkCheckoutResult,
  getMyPayment,
  getPaymentForStaff,
  handleRazorpayWebhook,
  listMyPayments,
  listPaymentsForStaff,
  startPayment,
} from './service';

const signedIn: { [label: string]: string[] }[] = [{ firebaseIdToken: [] }, { sessionCookie: [] }];
const header = (value: string | string[] | undefined) =>
  typeof value === 'string' ? value : undefined;

export const paymentRoutes: FastifyPluginAsyncZod = async (app) => {
  // A student's own data: never kept by a browser cache or a proxy.
  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
    reply.header('vary', 'Accept-Language');
  });

  app.post(
    '/v1/me/enrolments/:enrolmentId/payments',
    {
      schema: {
        tags: ['payments'],
        summary: 'Start paying for my enrolment: a Razorpay order at the plan’s price',
        security: signedIn,
        params: z.object({ enrolmentId: z.uuid() }),
        response: {
          200: StartPaymentResponse,
          201: StartPaymentResponse,
          401: Problem,
          404: Problem,
          409: Problem,
          502: Problem,
          503: Problem,
        },
      },
    },
    async (request, reply) => {
      try {
        const { result, created } = await startPayment(
          app.db,
          app.razorpay,
          request.user,
          request.params.enrolmentId,
          requestLocale(request),
        );
        return reply.status(created ? 201 : 200).send(result);
      } catch (err) {
        if (err instanceof ApiProblem && err.cause) {
          request.log.error({ err: err.cause }, 'Razorpay order failed');
        }
        throw err;
      }
    },
  );

  app.get(
    '/v1/me/payments',
    {
      schema: {
        tags: ['payments'],
        summary: 'My payments (receipts), newest first',
        security: signedIn,
        response: { 200: ListPaymentsResponse, 401: Problem },
      },
    },
    async (request) => ({
      items: await listMyPayments(app.db, request.user, requestLocale(request)),
    }),
  );

  app.get(
    '/v1/me/payments/:paymentId',
    {
      schema: {
        tags: ['payments'],
        summary: 'One of my payments; ask again while it is pending',
        security: signedIn,
        params: z.object({ paymentId: z.uuid() }),
        response: { 200: Payment, 401: Problem, 404: Problem },
      },
    },
    async (request) =>
      getMyPayment(app.db, request.user, request.params.paymentId, requestLocale(request)),
  );

  app.post(
    '/v1/me/payments/:paymentId/checkout',
    {
      schema: {
        tags: ['payments'],
        summary: 'Hand over Razorpay Checkout’s answer; the payment stays pending until confirmed',
        security: signedIn,
        params: z.object({ paymentId: z.uuid() }),
        body: CheckoutResultRequest,
        response: { 200: Payment, 400: Problem, 401: Problem, 404: Problem, 503: Problem },
      },
    },
    async (request) =>
      checkCheckoutResult(
        app.db,
        app.razorpay,
        request.user,
        request.params.paymentId,
        request.body,
        requestLocale(request),
      ),
  );

  app.get(
    '/v1/admin/payments',
    {
      schema: {
        tags: ['payments', 'admin'],
        summary: 'Staff: payments, newest first, by status, person, receipt or Razorpay id',
        security: signedIn,
        querystring: ListStaffPaymentsQuery,
        response: { 200: StaffPaymentPage, 400: Problem, 401: Problem, 403: Problem },
      },
    },
    async (request) =>
      listPaymentsForStaff(app.db, request.user, request.query, {
        ip: request.ip,
        locale: requestLocale(request),
      }),
  );

  app.get(
    '/v1/admin/payments/:paymentId',
    {
      schema: {
        tags: ['payments', 'admin'],
        summary: 'Staff: one payment, with its student and Razorpay ids',
        security: signedIn,
        params: z.object({ paymentId: z.uuid() }),
        response: { 200: StaffPayment, 400: Problem, 401: Problem, 403: Problem, 404: Problem },
      },
    },
    async (request) =>
      getPaymentForStaff(app.db, request.user, request.params.paymentId, {
        ip: request.ip,
        locale: requestLocale(request),
      }),
  );

  // Razorpay's server calls this. The signature covers the exact bytes, so the
  // body is kept as text here and read only after the signature is checked.
  await app.register(async (webhook) => {
    webhook.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) =>
      done(null, body),
    );
    webhook.post(
      '/v1/payments/razorpay/webhook',
      {
        schema: {
          tags: ['payments'],
          summary: 'Razorpay webhook (payment.captured, order.paid); signed by Razorpay',
          body: z.string(),
          response: { 204: z.null(), 400: Problem, 503: Problem },
        },
      },
      async (request, reply) => {
        const { outcome, confirmed } = await handleRazorpayWebhook(app.db, app.razorpay, {
          rawBody: request.body as string,
          signature: header(request.headers['x-razorpay-signature']),
          eventId: header(request.headers['x-razorpay-event-id']),
        });
        // After the commit: the receipt and welcome emails (notifications module).
        if (confirmed) app.events.emit('payment.confirmed', confirmed);
        if (outcome === 'amount_mismatch') {
          request.log.error('Razorpay paid a different amount than the order: not accepted');
        } else {
          request.log.info({ outcome }, 'Razorpay webhook');
        }
        return reply.status(204).send(null);
      },
    );
  });
};
