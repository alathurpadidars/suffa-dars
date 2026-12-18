import { z } from 'zod';

/**
 * Every setting the API reads, checked once at start-up. A missing or wrong value
 * stops the API with a clear message instead of failing later on a request.
 * The names and placeholder values are in the root .env.example.
 */
/** An optional setting: a line left empty in .env (`KEY=`) counts as not set. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const EnvSchema = z.object({
  /**
   * Where this API runs. "development" is a developer's laptop against the dev
   * server, "test" is the test suite. Staging and production are added when the
   * hosting is chosen (docs/decision-log.md D-12).
   */
  APP_ENV: z.enum(['development', 'test']).default('development'),
  /** 127.0.0.1 keeps the API private to your laptop. */
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  /**
   * Your own database on the dev server (the line add-developer.sh made for you).
   * Checked by packages/db's guard: development never touches production.
   */
  DATABASE_URL: optional(z.string()),
  /**
   * The Firebase project whose sign-in tokens the API accepts. `demo-suffa`
   * works only with the Auth emulator (no Google project needed); the
   * `suffa-dev` project comes later (docs/decisions/0012-firebase-phone-otp.md).
   */
  FIREBASE_PROJECT_ID: z
    .string()
    .regex(/^[a-z][a-z0-9-]{4,29}$/)
    .default('demo-suffa'),
  /**
   * host:port of the Firebase Auth emulator (`pnpm dev:auth`), e.g. 127.0.0.1:9099.
   * firebase-admin reads it itself. Never set outside development: emulator
   * tokens are not signed.
   */
  FIREBASE_AUTH_EMULATOR_HOST: optional(z.string().regex(/^[A-Za-z0-9.-]+:[0-9]{2,5}$/)),
  /**
   * How many requests one internet address may make in a minute before the API
   * answers 429 (core/rate-limit.ts).
   */
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(600),
  /**
   * Your storage bucket on the dev server's MinIO (the S3_* lines add-developer.sh
   * and add-storage-key.sh made for you). Optional: without them the API starts,
   * and /readyz reports storage as not set up.
   */
  S3_ENDPOINT: optional(z.url({ protocol: /^https?$/ })),
  S3_REGION: z.string().min(1).default('us-east-1'),
  S3_BUCKET: optional(z.string().regex(/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/)),
  S3_FORCE_PATH_STYLE: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  S3_ACCESS_KEY_ID: optional(z.string()),
  S3_SECRET_ACCESS_KEY: optional(z.string()),
  /**
   * How email leaves (docs/24-email.md). Only `smtp` for now: Mailpit on the dev
   * server, where every email stays (http://ramshad-pc:8025). Resend comes with
   * staging and production (decision log D-12).
   */
  EMAIL_PROVIDER: z.enum(['smtp']).default('smtp'),
  SMTP_URL: optional(z.url({ protocol: /^smtps?$/ })),
  EMAIL_FROM: z.string().min(3).default('SUFFA Dev <dev@suffa.test>'),
  EMAIL_REPLY_TO: optional(z.string()),
  /**
   * Razorpay (website payments, docs/07-finance.md). TEST keys only: a live key
   * (rzp_live_…) is refused, because development never touches real money
   * (AGENTS.md rule 10). Set all three or none; without them, paying answers 503.
   */
  RAZORPAY_KEY_ID: optional(
    z.string().regex(/^rzp_test_[A-Za-z0-9]+$/, 'must be a Razorpay TEST key id (rzp_test_…)'),
  ),
  RAZORPAY_KEY_SECRET: optional(z.string().min(8)),
  RAZORPAY_WEBHOOK_SECRET: optional(z.string().min(8)),
  /** Comma-separated origins allowed to call the API with cookies, e.g. the website. */
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.url({ protocol: /^https?$/ })).min(1)),
});

/** Settings that only make sense together. */
const CheckedEnvSchema = EnvSchema.refine(
  (env) =>
    [env.RAZORPAY_KEY_ID, env.RAZORPAY_KEY_SECRET, env.RAZORPAY_WEBHOOK_SECRET].filter(Boolean)
      .length %
      3 ===
    0,
  { error: 'set all three RAZORPAY_* settings, or none', path: ['RAZORPAY_KEY_ID'] },
);

export type Env = z.infer<typeof CheckedEnvSchema>;

/** Reads and checks the settings. Throws one error that lists every bad value. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = CheckedEnvSchema.safeParse(source);
  if (!parsed.success) {
    const lines = parsed.error.issues.map(
      (issue) => `  ${issue.path.join('.') || '(settings)'}: ${issue.message}`,
    );
    throw new Error(
      `The API settings are not valid. Check .env against .env.example (repository root):\n${lines.join('\n')}`,
    );
  }
  return parsed.data;
}
