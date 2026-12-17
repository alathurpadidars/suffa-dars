import type { Db } from '@suffa/db';
import fp from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyInstance {
    /** The database. Only a module's repository uses it, and only for its own tables. */
    db: Db;
  }
}

/** Makes the database available as `app.db` to every module. */
export const dbPlugin = fp<{ db: Db }>(
  async (app, { db }) => {
    app.decorate('db', db);
  },
  { name: 'suffa-db' },
);
