'use client';

import { getApps, initializeApp } from 'firebase/app';
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth';

export type FirebaseEnv = {
  apiKey?: string;
  projectId?: string;
  authDomain?: string;
  emulatorHost?: string;
};

/** Next.js only puts NEXT_PUBLIC_ values in the browser code when each is written out in full. */
const fromEnv: FirebaseEnv = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  emulatorHost: process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST,
};

/**
 * The website's Firebase settings (docs/18-environment-setup.md, NEXT_PUBLIC_FIREBASE_*).
 * They are public by design: they name the project, they are not passwords.
 * Without them, the settings point at the Auth emulator of `pnpm dev:auth`
 * (project demo-suffa, decision log D-08), so development needs no Google project.
 * With a real project, set NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST to an empty value.
 */
export function firebaseConfig(env: FirebaseEnv = fromEnv) {
  const projectId = env.projectId || 'demo-suffa';
  return {
    apiKey: env.apiKey || 'demo-key',
    projectId,
    authDomain: env.authDomain || `${projectId}.firebaseapp.com`,
    /** "127.0.0.1:9099" in development; empty with a real Firebase project. */
    emulatorHost: env.emulatorHost ?? '127.0.0.1:9099',
  };
}

let auth: Auth | undefined;

/** Firebase Authentication for this browser tab. Client code only. */
export function firebaseAuth(): Auth {
  if (auth) return auth;
  const { emulatorHost, ...options } = firebaseConfig();
  auth = getAuth(getApps()[0] ?? initializeApp(options));
  if (emulatorHost) {
    connectAuthEmulator(auth, `http://${emulatorHost}`, { disableWarnings: true });
  }
  return auth;
}
