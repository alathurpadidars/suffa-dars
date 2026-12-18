import { Enrolment } from '@suffa/contracts/admissions';
import { type Course, ListCoursesResponse } from '@suffa/contracts/catalogue';
import { expect } from 'vitest';
import type { App } from '../src/app';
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
