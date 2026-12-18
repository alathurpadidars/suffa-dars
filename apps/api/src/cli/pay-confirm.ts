// Confirms a Razorpay TEST payment on your laptop, as Razorpay's own server
// would if it could reach your laptop:
//
//   pnpm pay:confirm               lists the payments waiting for Razorpay
//   pnpm pay:confirm <paymentId>   sends the "payment captured" message for one
//
// After you pay with a test card in Razorpay Checkout, the payment stays
// "pending": Razorpay's message (the webhook) goes to the internet, not to your
// laptop. This sends that message to the API running on your laptop, signed
// with your own TEST webhook secret from .env. The API checks it exactly like
// Razorpay's (AGENTS.md rule 5), marks the payment paid, opens the course and
// sends the receipt and welcome emails to Mailpit.
//
// Development only: it refuses to run unless APP_ENV is development, the
// Razorpay keys are TEST keys (env.ts refuses live keys) and the database is the
// dev server's. It never talks to Razorpay.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertDevDatabase, createDatabase } from '@suffa/db';
import { loadEnv } from '../env';
import { capturedWebhook, findWaitingOrder, newestWaitingOrders } from '../modules/payments';

const envFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const rupees = (minor: number) => `₹${(minor / 100).toLocaleString('en-IN')}`;

async function main() {
  const env = loadEnv();
  if (env.APP_ENV !== 'development') {
    throw new Error('pnpm pay:confirm runs only on a laptop (APP_ENV=development).');
  }
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    throw new Error(
      'The Razorpay test keys are not in .env (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET). See apps/api/src/modules/payments/README.md.',
    );
  }
  assertDevDatabase(env.DATABASE_URL);
  const database = createDatabase(env.DATABASE_URL as string, {
    applicationName: 'suffa-pay-confirm',
  });
  try {
    const paymentId = process.argv[2];
    if (!paymentId) {
      const waiting = await newestWaitingOrders(database.db);
      if (waiting.length === 0) {
        console.log('No Razorpay payment is waiting. Pay with a test card on the website first.');
        return;
      }
      console.log('Payments waiting for Razorpay, newest first:\n');
      for (const order of waiting) {
        console.log(
          `  ${order.id}  ${rupees(order.amountMinor)}  started ${order.createdAt.toISOString()}`,
        );
      }
      console.log(
        '\nThe database is shared: confirm only your own. Then run: pnpm pay:confirm <id>',
      );
      return;
    }

    const order = await findWaitingOrder(database.db, paymentId);
    if ('problem' in order) throw new Error(`Cannot confirm it: ${order.problem}`);

    const host = env.HOST === '0.0.0.0' ? '127.0.0.1' : env.HOST;
    const { body, headers } = capturedWebhook(order, env.RAZORPAY_WEBHOOK_SECRET);
    let res: Response;
    try {
      res = await fetch(`http://${host}:${env.PORT}/v1/payments/razorpay/webhook`, {
        method: 'POST',
        headers,
        body,
      });
    } catch {
      throw new Error(
        `The API is not answering at http://${host}:${env.PORT}. Start it with pnpm dev.`,
      );
    }
    if (res.status !== 204) {
      throw new Error(`The API refused it (${res.status}): ${await res.text()}`);
    }
    const after = await findWaitingOrder(database.db, paymentId);
    if ('problem' in after && after.problem === 'It is already paid.') {
      console.log(
        `✓ Payment ${paymentId} (${rupees(order.amountMinor)}) is paid and the course is open. If the student gave an email address, the receipt and welcome emails are in Mailpit (port 8025 on the dev server).`,
      );
    } else {
      console.log(
        '✗ The API took the message but the payment is not paid. Look at the API log for "Razorpay webhook".',
      );
      process.exitCode = 1;
    }
  } finally {
    await database.close();
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
