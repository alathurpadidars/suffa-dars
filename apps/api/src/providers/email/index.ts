import type { Env } from '../../env';
import { createSmtpEmailProvider } from './smtp';
import { EmailNotConfiguredError, type EmailProvider } from './types';

export { type EmailContent, renderEmail } from './layout';
export { createMemoryEmailProvider } from './memory';
export { createSmtpEmailProvider } from './smtp';
export * from './types';

/** The email provider the settings ask for. Without SMTP_URL the API starts, and sending fails clearly. */
export function createEmailProvider(env: Env): EmailProvider {
  if (!env.SMTP_URL) {
    const missing = async (): Promise<never> => {
      throw new EmailNotConfiguredError();
    };
    return { send: missing, ping: missing };
  }
  return createSmtpEmailProvider({
    transport: env.SMTP_URL,
    from: env.EMAIL_FROM,
    replyTo: env.EMAIL_REPLY_TO,
  });
}
