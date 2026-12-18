import { createHmac } from 'node:crypto';
import { Enrolment } from '@suffa/contracts/admissions';
import { type Course, ListCoursesResponse } from '@suffa/contracts/catalogue';
import { expect } from 'vitest';
import type { App } from '../src/app';
import { createRazorpay } from '../src/providers/razorpay';
import { signedInAs } from './helpers';

// Helpers for the admissions tests (profile, enrolment, payments, staff views).

/** The current privacy policy version (apps/api/src/modules/users/policies.ts). */
export const POLICY = { policy: 'privacy_policy', version: '2026-12-21' } as const;

/** The published courses by code: men, women, tahseen, qasas. */
export async function catalogue(app: App): Promise<Record<string, Course>> {
  const res = await app.inject({ method: 'GET', url: '/v1/courses' });
  const { items } = ListCoursesResponse.parse(res.json());
  return Object.fromEntries(items.map((course) => [course.code, course]));
}

/** A new Firebase user who filled in the sign-up form and agreed to the privacy policy. */
export async function readyStudent(app: App, uid: string, gender: 'male' | 'female') {
  const headers = signedInAs(uid);
  const profile = await app.inject({
    method: 'PUT',
    url: '/v1/me/profile',
    headers,
    payload: {
      fullName: `Test ${uid}`,
      gender,
      country: 'IN',
      state: 'Kerala',
      district: 'Malappuram',
      place: null,
      whatsapp: null,
    },
  });
  expect(profile.statusCode).toBe(200);
  const consent = await app.inject({
    method: 'POST',
    url: '/v1/me/consents',
    headers,
    payload: POLICY,
  });
  expect(consent.statusCode).toBe(201);
  return headers;
}

/** The request to enrol in a course: all its subjects and the plan of `months`. */
export function enrolRequest(course: Course, months = 3) {
  const plan = course.plans.find((p) => p.months === months);
  if (!plan) throw new Error(`${course.code} has no ${months}-month plan`);
  return {
    courseId: course.id,
    planId: plan.id,
    subjectIds: course.subjects.map((subject) => subject.id),
  };
}

/** Enrols a ready student and returns the pending enrolment. */
export async function enrol(
  app: App,
  headers: Record<string, string>,
  course: Course,
  months = 3,
): Promise<Enrolment> {
  const res = await app.inject({
    method: 'POST',
    url: '/v1/me/enrolments',
    headers,
    payload: enrolRequest(course, months),
  });
  expect(res.statusCode).toBe(201);
  return Enrolment.parse(res.json());
}

// ---- Razorpay, without Razorpay -------------------------------------------------

/** Made-up test keys: nothing in the tests reaches Razorpay. */
export const RAZORPAY_TEST = {
  keyId: 'rzp_test_suffa',
  keySecret: 'test-key-secret',
  webhookSecret: 'test-webhook-secret',
} as const;

/** Signs like Razorpay: HMAC-SHA256 of the text with the secret, in hex. */
export const sign = (secret: string, text: string) =>
  createHmac('sha256', secret).update(text).digest('hex');

/**
 * The real Razorpay code with a stand-in for Razorpay's HTTPS API. Orders are
 * named order_test_1, order_test_2 …; `requests` keeps what was sent.
 */
export function testRazorpay() {
  const requests: { url: string; authorization: string; body: Record<string, unknown> }[] = [];
  const state = { failing: false };
  const http = (async (url: string | URL | Request, init?: RequestInit) => {
    if (state.failing) return Response.json({ error: 'down' }, { status: 500 });
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    const authorization = new Headers(init?.headers).get('authorization') ?? '';
    requests.push({ url: String(url), authorization, body });
    return Response.json({ id: `order_test_${requests.length}`, ...body });
  }) as typeof fetch;
  return { razorpay: createRazorpay(RAZORPAY_TEST, http), requests, state };
}

/** A Razorpay `payment.captured` (or `order.paid`) notification for an order. */
export function capturedEvent(orderId: string, amountMinor: number, event = 'payment.captured') {
  return {
    entity: 'event',
    event,
    payload: {
      payment: {
        entity: {
          id: `pay_${orderId}`,
          order_id: orderId,
          amount: amountMinor,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
          email: 'void@example.test',
        },
      },
    },
  };
}

/** Sends a webhook as Razorpay's server would: the exact body, signed. */
export function razorpayWebhook(
  app: App,
  event: object,
  options: { eventId: string; secret?: string; signature?: string | null },
) {
  const body = JSON.stringify(event);
  const signature =
    options.signature === undefined
      ? sign(options.secret ?? RAZORPAY_TEST.webhookSecret, body)
      : options.signature;
  return app.inject({
    method: 'POST',
    url: '/v1/payments/razorpay/webhook',
    headers: {
      'content-type': 'application/json',
      'x-razorpay-event-id': options.eventId,
      ...(signature === null ? {} : { 'x-razorpay-signature': signature }),
    },
    payload: body,
  });
}
