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
