import fp from 'fastify-plugin';
import type { EmailProvider } from '../providers/email';
import type { Storage } from '../providers/storage';

declare module 'fastify' {
  interface FastifyInstance {
    /** File storage with signed upload and download links (src/providers/storage). */
    storage: Storage;
    /** The one way to send email (src/providers/email, docs/24-email.md). */
    email: EmailProvider;
  }
}

/** Makes storage and email available to every module as app.storage and app.email. */
export const providersPlugin = fp<{ storage: Storage; email: EmailProvider }>(
  async (app, { storage, email }) => {
    app.decorate('storage', storage);
    app.decorate('email', email);
  },
  { name: 'suffa-providers' },
);
