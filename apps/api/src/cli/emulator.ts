// Talks to the Firebase Auth EMULATOR on this laptop, never a real Firebase
// project: every address here is http://<FIREBASE_AUTH_EMULATOR_HOST>/…, and
// "owner" is the emulator's own admin token. Used by pnpm auth:token and
// pnpm check:admissions.
import { demoFirebaseUidFor } from '@suffa/db';

export type Emulator = { host: string; project: string };

/** The emulator from .env, or an error that says how to start it. */
export function emulatorFromEnv(): Emulator {
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  if (!host) {
    throw new Error(
      'FIREBASE_AUTH_EMULATOR_HOST is not set. Add FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 to .env and start the emulator with `pnpm dev:auth`.',
    );
  }
  return { host, project: process.env.FIREBASE_PROJECT_ID ?? 'demo-suffa' };
}

async function post(
  emulator: Emulator,
  path: string,
  body: unknown,
): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(
      `http://${emulator.host}/identitytoolkit.googleapis.com/v1/${path}?key=emulator`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
  } catch {
    throw new Error(
      `The sign-in emulator is not answering at ${emulator.host}. Start it with pnpm dev:auth.`,
    );
  }
  const json = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(`The emulator refused ${path}: ${JSON.stringify(json.error ?? json)}`);
  }
  return json;
}

/** Makes the emulator account for a demo person, with their seeded Firebase id. */
async function createDemoAccount(emulator: Emulator, localId: string, phone: string) {
  const res = await fetch(
    `http://${emulator.host}/identitytoolkit.googleapis.com/v1/projects/${emulator.project}/accounts`,
    {
      method: 'POST',
      // "owner" is the emulator's own admin token; a real project refuses it.
      headers: { 'content-type': 'application/json', authorization: 'Bearer owner' },
      body: JSON.stringify({ localId, phoneNumber: phone }),
    },
  );
  if (res.ok) return;
  const message = JSON.stringify(await res.json());
  // Already made on an earlier run: fine.
  if (message.includes('DUPLICATE_LOCAL_ID') || message.includes('PHONE_NUMBER_EXISTS')) return;
  throw new Error(`The emulator refused the demo account: ${message}`);
}

/**
 * Signs in a phone number with the emulator's text-message code and returns
 * the ID token. A demo number from `pnpm db:seed` signs in as that demo person.
 */
export async function signInWithPhone(emulator: Emulator, phone: string): Promise<string> {
  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) {
    throw new Error(
      `"${phone}" is not a phone number in +<country><number> form, e.g. +919999000001`,
    );
  }
  const demoUid = demoFirebaseUidFor(phone);
  if (demoUid) await createDemoAccount(emulator, demoUid, phone);
  const { sessionInfo } = await post(emulator, 'accounts:sendVerificationCode', {
    phoneNumber: phone,
    recaptchaToken: 'emulator',
  });
  const codes = (await (
    await fetch(
      `http://${emulator.host}/emulator/v1/projects/${emulator.project}/verificationCodes`,
    )
  ).json()) as { verificationCodes?: { phoneNumber: string; code: string }[] };
  const code = codes.verificationCodes?.filter((entry) => entry.phoneNumber === phone).at(-1)?.code;
  if (!code) throw new Error('The emulator did not send a code. Is it running (`pnpm dev:auth`)?');
  const { idToken } = await post(emulator, 'accounts:signInWithPhoneNumber', {
    sessionInfo,
    code,
  });
  return String(idToken);
}

/** Signs in with the custom token from an email code (as the website does) and returns the ID token. */
export async function signInWithCustomToken(emulator: Emulator, token: string): Promise<string> {
  const { idToken } = await post(emulator, 'accounts:signInWithCustomToken', {
    token,
    returnSecureToken: true,
  });
  return String(idToken);
}
