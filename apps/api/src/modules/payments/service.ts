import type { Db } from '@suffa/db';
import { ApiProblem } from '../../core/errors';
import type { Locale } from '../../core/locale';
import { type RequestUser, requireSignedIn } from '../../core/permissions';
import type { Razorpay } from '../../providers/razorpay';
import { type CourseFacts, getCourseFacts } from '../courses';
import { getEnrolmentToPay } from '../enrolments';
import {
  findPaymentOfUser,
  findWaitingPayment,
  insertPayment,
  listPaymentsOfUser,
  type PaymentRow,
  setProviderOrder,
} from './repository';
import {
  AdmissionsProblemCode,
  type CheckoutResultRequest,
  type Payment,
  type PaymentStatus,
  type StartPaymentResponse,
} from './schemas';

const notSetUp = () =>
  new ApiProblem({
    status: 503,
    code: AdmissionsProblemCode.paymentsNotSetUp,
    title: 'Online payment is not available yet',
  });

const paymentNotFound = () =>
  new ApiProblem({
    status: 404,
    code: AdmissionsProblemCode.paymentNotFound,
    title: 'No such payment',
  });

/** Maps a row to the contract; `course` gives the title in the request's language. */
function toPayment(row: PaymentRow, course: Pick<CourseFacts, 'id' | 'code' | 'title' | 'plans'>) {
  const plan = course.plans.find((p) => p.id === row.planId);
  if (!plan) throw new Error(`Payment ${row.id} points at a missing plan`);
  const payment: Payment = {
    id: row.id,
    enrolmentId: row.enrolmentId,
    course: { id: course.id, code: course.code, title: course.title },
    plan: {
      id: plan.id,
      months: plan.months,
      priceMinor: plan.priceMinor,
      listPriceMinor: plan.listPriceMinor,
      currency: plan.currency,
    },
    amountMinor: row.amountMinor,
    currency: 'INR',
    provider: row.provider as Payment['provider'],
    method: row.method as Payment['method'],
    status: row.status as PaymentStatus,
    createdAt: row.createdAt.toISOString(),
    paidAt: row.paidAt?.toISOString() ?? null,
    receiptNo: row.receiptNo,
  };
  return payment;
}

async function toPayments(db: Db, rows: PaymentRow[], locale: Locale): Promise<Payment[]> {
  const courses = await getCourseFacts(
    db,
    rows.map((row) => row.courseId),
    locale,
  );
  return rows.map((row) => {
    const course = courses.get(row.courseId);
    if (!course) throw new Error(`Payment ${row.id} points at a missing course`);
    return toPayment(row, course);
  });
}

/**
 * The student starts paying for their own enrolment on the website. The amount
 * is the plan's price in the database (paise), never a number from the browser.
 * A payment still waiting for the same plan is handed back (`created: false`),
 * so Checkout opened twice never makes two orders.
 */
export async function startPayment(
  db: Db,
  razorpay: Razorpay | null,
  user: RequestUser | null,
  enrolmentId: string,
  locale: Locale,
): Promise<{ result: StartPaymentResponse; created: boolean }> {
  requireSignedIn(user);
  if (!razorpay) throw notSetUp();
  const due = await getEnrolmentToPay(db, user.id, enrolmentId, locale);
  const amountMinor = due.plan.priceMinor;
  const waiting = await findWaitingPayment(db, { enrolmentId, planId: due.plan.id, amountMinor });
  const row =
    waiting?.providerOrderId != null
      ? waiting
      : await db.transaction(async (tx) => {
          const payment = await insertPayment(tx, {
            userId: user.id,
            enrolmentId,
            courseId: due.courseId,
            planId: due.plan.id,
            track: due.track,
            amountMinor,
            provider: 'razorpay',
          });
          // If Razorpay fails, the transaction is undone: no payment is left behind.
          const order = await razorpay
            .createOrder({
              amountMinor,
              currency: 'INR',
              receipt: payment.id,
              notes: { paymentId: payment.id, enrolmentId },
            })
            .catch((err: unknown) => {
              const problem = new ApiProblem({
                status: 502,
                code: AdmissionsProblemCode.paymentProviderFailed,
                title: 'The payment could not start. Nothing was charged; please try again.',
              });
              problem.cause = err; // logged by the route
              throw problem;
            });
          return setProviderOrder(tx, payment.id, order.orderId);
        });
  return {
    result: {
      payment: toPayment(row, { ...due.course, plans: [due.plan] }),
      razorpay: {
        keyId: razorpay.keyId,
        orderId: row.providerOrderId as string,
        amountMinor: row.amountMinor,
        currency: 'INR',
      },
    },
    created: row !== waiting,
  };
}

/** The signed-in student's payments (receipts), newest first. */
export async function listMyPayments(db: Db, user: RequestUser | null, locale: Locale) {
  requireSignedIn(user);
  return toPayments(db, await listPaymentsOfUser(db, user.id), locale);
}

/** One of the student's own payments; the result page asks again while it is pending. */
export async function getMyPayment(
  db: Db,
  user: RequestUser | null,
  paymentId: string,
  locale: Locale,
): Promise<Payment> {
  requireSignedIn(user);
  const row = await findPaymentOfUser(db, user.id, paymentId);
  if (!row) throw paymentNotFound();
  const [payment] = await toPayments(db, [row], locale);
  return payment as Payment;
}

/**
 * Checkout's answer, checked against the key secret. A good signature changes
 * nothing: only Razorpay's webhook (next pull request) marks a payment paid
 * (AGENTS.md rule 5).
 */
export async function checkCheckoutResult(
  db: Db,
  razorpay: Razorpay | null,
  user: RequestUser | null,
  paymentId: string,
  input: CheckoutResultRequest,
  locale: Locale,
): Promise<Payment> {
  requireSignedIn(user);
  if (!razorpay) throw notSetUp();
  const row = await findPaymentOfUser(db, user.id, paymentId);
  if (!row) throw paymentNotFound();
  const signed =
    row.providerOrderId === input.razorpayOrderId &&
    razorpay.checkCheckoutSignature({
      orderId: row.providerOrderId,
      paymentId: input.razorpayPaymentId,
      signature: input.razorpaySignature,
    });
  if (!signed) {
    throw new ApiProblem({
      status: 400,
      code: AdmissionsProblemCode.checkoutSignatureBad,
      title: 'This payment answer could not be checked',
    });
  }
  const [payment] = await toPayments(db, [row], locale);
  return payment as Payment;
}
