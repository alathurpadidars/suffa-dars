import type { EmailMessage, EmailProvider } from './types';

/** For tests: keeps every email in `sent` instead of sending it. */
export function createMemoryEmailProvider(): EmailProvider & { sent: EmailMessage[] } {
  const sent: EmailMessage[] = [];
  return {
    sent,
    async send(message) {
      sent.push(message);
      return { providerMessageId: `memory-${sent.length}` };
    },
    async ping() {},
  };
}
