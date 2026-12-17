// The Drizzle query helpers, re-exported so every app uses the one copy of
// drizzle-orm that packages/db is built with. Import them from '@suffa/db/orm',
// never from 'drizzle-orm' directly: two copies of drizzle-orm in one app give
// type errors and queries that do not match the schema's columns.
export {
  and,
  asc,
  between,
  count,
  desc,
  eq,
  exists,
  gt,
  gte,
  ilike,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  not,
  notInArray,
  or,
  type SQL,
  sql,
} from 'drizzle-orm';
export type { AnyPgColumn, PgColumn } from 'drizzle-orm/pg-core';
