// Checks, in plain words, that everything the API needs on your laptop works:
// your database, your storage bucket, email (Mailpit) and the sign-in emulator.
//
//   pnpm services:check
//
// It reads the .env at the root of your checkout, like the API. It writes one
// small test file to your own bucket and deletes it again, and sends one test
// email to Mailpit (nothing reaches a real inbox).
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertDevDatabase, createDatabase } from '@suffa/db';
import { loadEnv } from '../env';
import { createEmailProvider } from '../providers/email';
import { createStorage, newObjectKey } from '../providers/storage';

const envFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

type Result = { name: string; ok: boolean; detail: string };

async function check(name: string, run: () => Promise<string>): Promise<Result> {
  try {
    return { name, ok: true, detail: await run() };
  } catch (err) {
    return { name, ok: false, detail: err instanceof Error ? err.message : String(err) };
  }
}

async function main() {
  if (!existsSync(envFile)) {
    console.log(
      'No .env at the root of your checkout (copy .env.example to .env). Using only the settings already in this terminal.\n',
    );
  }
  const env = loadEnv();
  const results: Result[] = [];

  results.push(
    await check('Database', async () => {
      const target = assertDevDatabase(env.DATABASE_URL);
      const database = createDatabase(env.DATABASE_URL as string, {
        applicationName: 'suffa-check',
      });
      try {
        await database.ping();
      } finally {
        await database.close();
      }
      return `${target.database} on ${target.host}`;
    }),
  );

  results.push(
    await check('Storage', async () => {
      const storage = createStorage(env);
      await storage.ping();
      const key = newObjectKey('checks', 'hello.txt');
      const body = `SUFFA storage check ${new Date().toISOString()}`;
      const upload = await storage.presignUpload({
        key,
        contentType: 'text/plain',
        maxBytes: 1024,
      });
      const form = new FormData();
      for (const [field, value] of Object.entries(upload.fields)) form.append(field, value);
      form.append('file', new Blob([body], { type: 'text/plain' }), 'hello.txt');
      const posted = await fetch(upload.url, { method: 'POST', body: form });
      if (!posted.ok) throw new Error(`Upload refused (${posted.status}): ${await posted.text()}`);
      const download = await storage.presignDownload({ key });
      const got = await fetch(download.url);
      if (!got.ok || (await got.text()) !== body)
        throw new Error('The file read back is not the one written');
      await storage.delete(key);
      return `bucket ${env.S3_BUCKET}: upload, download and delete work`;
    }),
  );

  results.push(
    await check('Email', async () => {
      const email = createEmailProvider(env);
      await email.ping();
      await email.send({
        to: 'services-check@suffa.test',
        subject: 'SUFFA email check',
        text: 'If you can read this in Mailpit, email works.',
        html: '<p>If you can read this in Mailpit, email works.</p>',
        category: 'test',
      });
      const host = new URL(env.SMTP_URL as string).hostname;
      return `sent a test email; open http://${host}:8025 to see it`;
    }),
  );

  results.push(
    await check('Sign-in emulator', async () => {
      const host = env.FIREBASE_AUTH_EMULATOR_HOST;
      if (!host) throw new Error('FIREBASE_AUTH_EMULATOR_HOST is not set in .env');
      const res = await fetch(`http://${host}/`);
      if (!res.ok) throw new Error(`The emulator answered ${res.status}`);
      return `Firebase Auth emulator on ${host} (project ${env.FIREBASE_PROJECT_ID})`;
    }).then((result) =>
      result.ok || !/fetch failed|ECONNREFUSED/.test(result.detail)
        ? result
        : { ...result, detail: 'not running: start it with `pnpm dev:auth` in another terminal' },
    ),
  );

  for (const result of results) {
    console.log(`${result.ok ? '✓' : '✗'} ${result.name}: ${result.detail}`);
  }
  if (results.some((result) => !result.ok)) {
    console.log(
      '\nSomething is not working. apps/api/README.md, "Storage and email", says how to fix each line.',
    );
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
