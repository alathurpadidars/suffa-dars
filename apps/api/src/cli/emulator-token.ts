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
import { emulatorFromEnv, signInWithPhone } from './emulator';

const envFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

async function main() {
  const phone = process.argv[2] ?? '+919999000001';
  const idToken = await signInWithPhone(emulatorFromEnv(), phone);
  console.log(`Signed in on the emulator as ${phone}. The token works for one hour:\n`);
  console.log(idToken);
  console.log('\nTry it:');
  console.log(`curl -H "Authorization: Bearer ${idToken}" http://127.0.0.1:4000/v1/me/account`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
