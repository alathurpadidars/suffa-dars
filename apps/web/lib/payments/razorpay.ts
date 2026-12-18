import type { CheckoutResultRequest, StartPaymentResponse } from '@suffa/contracts/admissions';

// Razorpay Checkout on the website (#37, docs/07 section 4). Test mode in
// development: the API hands over its test key id, never a secret.

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
};

type RazorpayCheckout = {
  open: () => void;
  on: (event: 'payment.failed', listener: () => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}

let loading: Promise<void> | undefined;

function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = undefined;
      reject(new Error('Razorpay Checkout did not load'));
    };
    document.head.append(script);
  });
  return loading;
}

/**
 * How Checkout ended. "paid" only means Checkout says so: the API checks the
 * signature, and the payment stays "pending" until Razorpay's webhook confirms it.
 */
export type CheckoutEnd =
  { kind: 'paid'; result: CheckoutResultRequest } | { kind: 'closed' } | { kind: 'failed' };

/** Turns Checkout's answer into the API's request (CheckoutResultRequest). */
export function checkoutResultOf(response: RazorpaySuccess): CheckoutResultRequest {
  return {
    razorpayOrderId: response.razorpay_order_id,
    razorpayPaymentId: response.razorpay_payment_id,
    razorpaySignature: response.razorpay_signature,
  };
}

export async function openCheckout(
  started: StartPaymentResponse,
  text: { name: string; description: string },
): Promise<CheckoutEnd> {
  await loadCheckout();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error('Razorpay Checkout did not load');
  return new Promise<CheckoutEnd>((resolve) => {
    let failed = false;
    const checkout = new Razorpay({
      key: started.razorpay.keyId,
      order_id: started.razorpay.orderId,
      amount: started.razorpay.amountMinor,
      currency: started.razorpay.currency,
      name: text.name,
      description: text.description,
      // --suffa-blue (packages/ui/src/tokens.css); Checkout needs a plain colour.
      theme: { color: '#0859df' },
      handler: (response) => resolve({ kind: 'paid', result: checkoutResultOf(response) }),
      // Checkout lets the student try again after a failure; closing it ends here.
      modal: { ondismiss: () => resolve(failed ? { kind: 'failed' } : { kind: 'closed' }) },
    });
    checkout.on('payment.failed', () => {
      failed = true;
    });
    checkout.open();
  });
}
