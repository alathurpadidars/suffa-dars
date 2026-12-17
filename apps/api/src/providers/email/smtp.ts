import nodemailer from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import type { EmailMessage, EmailProvider } from './types';

/**
 * SMTP: Mailpit on the dev server in development. Mailpit keeps every email
 * and shows it at http://<dev server>:8025; nothing reaches a real inbox.
 * `transport` may also be a nodemailer test transport ({ jsonTransport: true }).
 */
export function createSmtpEmailProvider(options: {
  transport: string | SMTPTransport.Options | { jsonTransport: true };
  from: string;
  replyTo?: string;
}): EmailProvider {
  const transporter = nodemailer.createTransport(options.transport as SMTPTransport.Options);
  return {
    async send(message: EmailMessage) {
      const info = await transporter.sendMail({
        from: options.from,
        replyTo: options.replyTo,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
        headers: {
          'X-SUFFA-Category': message.category,
          ...(message.idempotencyKey ? { 'X-SUFFA-Idempotency-Key': message.idempotencyKey } : {}),
        },
      });
      return { providerMessageId: info.messageId };
    },
    async ping() {
      await transporter.verify();
    },
  };
}
