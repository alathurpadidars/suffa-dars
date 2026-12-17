import { z } from 'zod';

/**
 * Every setting the API reads, checked once at start-up. A missing or wrong value
 * stops the API with a clear message instead of failing later on a request.
 * The names and placeholder values are in the root .env.example.
 */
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
  DATABASE_URL: z.string().optional(),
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
  FIREBASE_AUTH_EMULATOR_HOST: z
    .string()
    .regex(/^[A-Za-z0-9.-]+:[0-9]{2,5}$/)
    .optional(),
  /**
   * How many requests one internet address may make in a minute before the API
   * answers 429 (core/rate-limit.ts).
   */
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(600),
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

export type Env = z.infer<typeof EnvSchema>;

/** Reads and checks the settings. Throws one error that lists every bad value. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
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
