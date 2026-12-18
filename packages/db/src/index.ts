/** A new id, the same kind every table uses (UUID v7), for when the id is needed before the insert. */
export { uuidv7 as newId } from 'uuidv7';
export { createDatabase, type Database, type Db, type Schema } from './client';
export {
  assertDevDatabase,
  type DevDatabase,
  DevDatabaseGuardError,
  SHARED_DATABASE,
} from './guard';
export { MIGRATIONS_FOLDER } from './migrate';
export * as schema from './schema';
export {
  DEMO_STUDENTS,
  DEMO_USERS,
  demoFirebaseUidFor,
  PERMISSIONS,
  type PermissionCode,
  ROLES,
  seed,
} from './seed';
