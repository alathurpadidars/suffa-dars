import type { FullConfig } from '@playwright/test';

/**
 * `next dev` compiles each route the first time it is requested, which can take
 * longer than an assertion waits. Request every route once, one at a time, before the
 * tests start. Dynamic routes compile the same for any id.
 */
const ROUTES = [
  '/en',
  '/en/courses',
  '/en/courses/any',
  '/en/free-classes',
  '/en/classes/any',
  '/en/sign-in',
  '/en/learn',
  '/en/learn/courses/any',
  '/en/learn/classes/any',
  '/en/learn/doubts',
  '/en/learn/profile',
  '/en/admin',
  '/en/admin/classes',
  '/en/admin/classes/new',
  '/en/admin/classes/any',
  '/en/admin/students',
  '/en/admin/students/new',
  '/en/admin/students/any',
  '/en/admin/payments',
  '/en/admin/doubts',
  '/en/admin/doubts/any',
];

export default async function warmUp(config: FullConfig) {
  const baseURL = config.projects[0]?.use.baseURL;
  if (!baseURL) return;
  for (const route of ROUTES) {
    await fetch(new URL(route, baseURL));
  }
}
