import fp from 'fastify-plugin';
import type { EmailProvider } from '../providers/email';
import type { Razorpay } from '../providers/razorpay';
import type { Storage } from '../providers/storage';
import type { VideoProvider } from '../providers/video';

declare module 'fastify' {
  interface FastifyInstance {
    /** File storage with signed upload and download links (src/providers/storage). */
    storage: Storage;
    /** The one way to send email (src/providers/email, docs/24-email.md). */
    email: EmailProvider;
    /** Website payments (src/providers/razorpay); null until its test keys are set in .env. */
    razorpay: Razorpay | null;
    /** Lesson recordings (src/providers/video): MinIO on laptops, Cloudflare Stream later. */
    video: VideoProvider;
  }
}

/** Makes storage, email, Razorpay and video available to every module as app.storage and so on. */
export const providersPlugin = fp<{
  storage: Storage;
  email: EmailProvider;
  razorpay: Razorpay | null;
  video: VideoProvider;
}>(
  async (app, { storage, email, razorpay, video }) => {
    app.decorate('storage', storage);
    app.decorate('email', email);
    app.decorate('razorpay', razorpay);
    app.decorate('video', video);
  },
  { name: 'suffa-providers' },
);
