// Signs in to the Firebase Auth emulator with a phone number and prints the ID
// token, so you can call the API as that person without the website or the app:
//
//   pnpm auth:token +919999000001
//
// With a made-up demo number from `pnpm db:seed` (packages/db/README.md), you
// are signed in as that demo person: the emulator account gets their Firebase id.
//
// Development only: it refuses to run unless FIREBASE_AUTH_EMULATOR_HOST is set,
// so it can never reach a real Firebase project.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { demoFirebaseUidFor } from '@suffa/db';

const envFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const emulator = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const project = process.env.FIREBASE_PROJECT_ID ?? 'demo-suffa';
const phone = process.argv[2] ?? '+919999000001';

async function post(path: string, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(
    `http://${emulator}/identitytoolkit.googleapis.com/v1/${path}?key=emulator`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
  const json = (await res.json()) as Record<string, unknown>;
  if (!res.ok)
    throw new Error(`The emulator refused ${path}: ${JSON.stringify(json.error ?? json)}`);
  return json;
}

/** Makes the emulator account for a demo person, with their seeded Firebase id. */
async function createDemoAccount(localId: string) {
  const res = await fetch(
    `http://${emulator}/identitytoolkit.googleapis.com/v1/projects/${project}/accounts`,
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

async function main() {
  if (!emulator) {
    throw new Error(
      'FIREBASE_AUTH_EMULATOR_HOST is not set. Add FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 to .env and start the emulator with `pnpm dev:auth`.',
    );
  }
  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) {
    throw new Error(
      `"${phone}" is not a phone number in +<country><number> form, e.g. +919999000001`,
    );
  }
  const demoUid = demoFirebaseUidFor(phone);
  if (demoUid) await createDemoAccount(demoUid);
  const { sessionInfo } = await post('accounts:sendVerificationCode', {
    phoneNumber: phone,
    recaptchaToken: 'emulator',
  });
  const codes = (await (
    await fetch(`http://${emulator}/emulator/v1/projects/${project}/verificationCodes`)
  ).json()) as { verificationCodes?: { phoneNumber: string; code: string }[] };
  const code = codes.verificationCodes?.filter((entry) => entry.phoneNumber === phone).at(-1)?.code;
  if (!code) throw new Error('The emulator did not send a code. Is it running (`pnpm dev:auth`)?');
  const { idToken } = await post('accounts:signInWithPhoneNumber', { sessionInfo, code });

  console.log(`Signed in on the emulator as ${phone}. The token works for one hour:\n`);
  console.log(idToken);
  console.log('\nTry it:');
  console.log(`curl -H "Authorization: Bearer ${idToken}" http://127.0.0.1:4000/v1/me/account`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
