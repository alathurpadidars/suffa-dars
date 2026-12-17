/**
 * Whether the screens that need sign-in may be shown at all: the admin area, the
 * student area (/learn) and the sign-in page.
 *
 * There is no sign-in API yet (the auth module, seat A), so these run only as a
 * development preview on the development mock (lib/api/mock). In a production build
 * every such path is a 404, so nothing unprotected is ever deployed. No password or
 * secret is involved. Checked in proxy.ts (before anything renders) and again in the
 * admin and student layouts.
 *
 * TODO(auth): replace this with server-side session checks: for /admin, signed in,
 * 2FA verified (docs/12-frontend.md section 5) and the needed permission from
 * GET /v1/me; for /learn, a student session. Redirect signed-out users to sign-in in
 * proxy.ts. Then delete this guard.
 */
export function isPreviewAvailable(): boolean {
  return process.env.NODE_ENV === 'development';
}

/** Paths that need sign-in, with or without a locale prefix. */
export const PREVIEW_ONLY_PATHS = ['admin', 'learn', 'sign-in'] as const;
