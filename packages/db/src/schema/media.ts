// module: media (lane 3). Lesson recordings and what staff publish (#91).
// Words: docs/glossary.md. No personal data here beyond who uploaded.
import { sql } from 'drizzle-orm';
import { bigint, check, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';
import { lessons } from './courses';
import { users } from './identity';

/**
 * One uploaded recording of a lesson: its video or its audio. A lesson may have
 * several over time (a better take); the newest ready one of each format plays.
 * `status` turns "ready" only from the video service's own word: its verified
 * webhook, or on a laptop the API's own check of storage (docs/05 §5, hard rule 5).
 */
export const recordings = pgTable(
  'recordings',
  {
    id: id(),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'restrict' }),
    /** video or audio. */
    format: text('format').notNull(),
    /** uploading, processing, ready or failed. */
    status: text('status').notNull().default('uploading'),
    /** laptop (MinIO on the dev server) or cloudflare (Cloudflare Stream). */
    provider: text('provider').notNull(),
    /** The provider's own name for it: a storage key, or a Stream video id. */
    providerRef: text('provider_ref').notNull(),
    sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
    durationSeconds: integer('duration_seconds'),
    uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
    readyAt: timestamp('ready_at', { withTimezone: true }),
    ...timestamps(),
  },
  (t) => [
    index('recordings_lesson_id_idx').on(t.lessonId, t.format, t.createdAt),
    index('recordings_provider_ref_idx').on(t.provider, t.providerRef),
    check('recordings_format_check', sql`${t.format} in ('video', 'audio')`),
    check(
      'recordings_status_check',
      sql`${t.status} in ('uploading', 'processing', 'ready', 'failed')`,
    ),
    check('recordings_provider_check', sql`${t.provider} in ('laptop', 'cloudflare')`),
    check('recordings_ready_check', sql`(${t.status} = 'ready') = (${t.readyAt} is not null)`),
    check('recordings_size_check', sql`${t.sizeBytes} > 0`),
  ],
);

/** What staff did with a lesson: published or not, and its PDF notes. One row per lesson. */
export const lessonMedia = pgTable('lesson_media', {
  lessonId: uuid('lesson_id')
    .primaryKey()
    .references(() => lessons.id, { onDelete: 'restrict' }),
  /** Null: students do not see the lesson yet. */
  publishedAt: timestamp('published_at', { withTimezone: true }),
  /** Storage key of the notes PDF; null when there are none. */
  notesKey: text('notes_key'),
  ...timestamps(),
});
