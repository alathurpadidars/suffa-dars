import type { SubjectOption } from '@suffa/contracts/curriculum';
import type { AdminClass, SaveAdminClassRequest } from '@suffa/contracts/media';
import { createHttpAdminClassesApi } from './admin-classes.http';
import { createMockAdminClassesApi } from './mock/admin-classes.mock';
import { browserMockDb } from './mock/browser';
import { apiBaseUrl, apiMode } from './mode';

/**
 * Everything the admin class screens need from the API. Screens call only this
 * interface, so switching from the mock to the real Fastify API changes no screen.
 * Every method throws ApiError on failure.
 */
export interface AdminClassesApi {
  /** All classes, newest edit first. */
  listClasses(): Promise<AdminClass[]>;
  getClass(classId: string): Promise<AdminClass>;
  createClass(request: SaveAdminClassRequest): Promise<AdminClass>;
  updateClass(classId: string, request: SaveAdminClassRequest): Promise<AdminClass>;
  listSubjects(): Promise<SubjectOption[]>;
}

let instance: AdminClassesApi | undefined;

/** The adapter for this browser session. Call it from client code only. */
export function adminClassesApi(): AdminClassesApi {
  instance ??=
    apiMode() === 'http'
      ? createHttpAdminClassesApi(apiBaseUrl())
      : createMockAdminClassesApi({ db: browserMockDb() });
  return instance;
}
