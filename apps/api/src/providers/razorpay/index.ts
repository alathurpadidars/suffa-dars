import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Env } from '../../env';

/**
 * Razorpay, the website's payment gateway (docs/07-finance.md §4). Only the
 * payments module uses it. In development the keys are TEST keys
 * (rzp_test_…, checked in env.ts): no real money moves.
 */
export interface Razorpay {
  /** The public key id the website gives Razorpay Checkout (not the secret). */
  readonly keyId: string;
  /** Creates an order for `amountMinor` paise; Checkout then takes the money for it. */
  createOrder(order: {
    amountMinor: number;
    currency: 'INR';
    /** Our payment id, so the Razorpay dashboard points back to it. */
    receipt: string;
    notes: Record<string, string>;
  }): Promise<{ orderId: string }>;
  /** True when Checkout's signature matches the order and payment ids (signed with the key secret). */
  checkCheckoutSignature(result: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean;
  /** True when the X-Razorpay-Signature header matches the exact body (signed with the webhook secret). */
  checkWebhookSignature(rawBody: string, signature: string): boolean;
}

export type RazorpayKeys = { keyId: string; keySecret: string; webhookSecret: string };

const API = 'https://api.razorpay.com/v1';

/** Compares an HMAC-SHA256 (hex) of `message` with `signature` in constant time. */
function signedBy(secret: string, message: string, signature: string): boolean {
  const expected = Buffer.from(createHmac('sha256', secret).update(message).digest('hex'));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Razorpay over HTTPS. Tests pass their own `http` instead of the real fetch. */
export function createRazorpay(keys: RazorpayKeys, http: typeof fetch = fetch): Razorpay {
  const auth = `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString('base64')}`;
  return {
    keyId: keys.keyId,
    async createOrder({ amountMinor, currency, receipt, notes }) {
      const res = await http(`${API}/orders`, {
        method: 'POST',
        headers: { authorization: auth, 'content-type': 'application/json' },
        body: JSON.stringify({ amount: amountMinor, currency, receipt, notes }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: unknown };
      if (!res.ok || typeof body.id !== 'string') {
        throw new Error(`Razorpay did not create the order (HTTP ${res.status})`);
      }
      return { orderId: body.id };
    },
    checkCheckoutSignature: ({ orderId, paymentId, signature }) =>
      signedBy(keys.keySecret, `${orderId}|${paymentId}`, signature),
    checkWebhookSignature: (rawBody, signature) => signedBy(keys.webhookSecret, rawBody, signature),
  };
}

/** Razorpay from the settings, or null when its keys are not set (payments then answer 503). */
export function razorpayFromEnv(env: Env): Razorpay | null {
  const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: keySecret } = env;
  const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET;
  if (!keyId || !keySecret || !webhookSecret) return null;
  return createRazorpay({ keyId, keySecret, webhookSecret });
}
