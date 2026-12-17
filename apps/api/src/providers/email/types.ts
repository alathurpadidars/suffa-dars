// Every email leaves through EmailProvider (docs/24-email.md §3). Modules never
// import nodemailer or a provider's SDK. From and Reply-To come from the
// settings, never from the caller.

export type EmailCategory = 'otp' | 'invitation' | 'welcome' | 'receipt' | 'reminder' | 'test';

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  /** Every email also has a plain-text part. */
  text: string;
  /** Used in our log, and as a tag where the provider supports one. */
  category: EmailCategory;
  /** The job id, for emails the worker sends, so a retry cannot send twice. */
  idempotencyKey?: string;
};

export interface EmailProvider {
  send(message: EmailMessage): Promise<{ providerMessageId: string }>;
  /** Answers when the provider can be reached (for /readyz). */
  ping(): Promise<void>;
}

export class EmailNotConfiguredError extends Error {
  constructor() {
    super(
      'Email is not set up: add your SMTP_URL line from the dev server to .env (apps/api/README.md, "Storage and email").',
    );
    this.name = 'EmailNotConfiguredError';
  }
}
