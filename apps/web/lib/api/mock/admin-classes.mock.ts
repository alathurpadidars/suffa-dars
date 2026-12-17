import { ClassProblemCode, SaveAdminClassRequest } from '@suffa/contracts/media';
import { fieldErrorsFromIssues, VALIDATION_FAILED } from '@suffa/contracts/problem';
import type { AdminClassesApi } from '../admin-classes';
import { ApiError } from '../api-error';
import { createMockDb, type MockDb, type MockOptions } from './db';
import { toAdminClass } from './joins';
import { SAMPLE_SUBJECTS, type StoredClass } from './sample-data';

// DEVELOPMENT-ONLY stand-in for the admin class endpoints (lib/api/mock/db.ts).
// It applies the same rules the API will: the shared contract schemas.

export function classNotFound(): ApiError {
  return new ApiError({ title: 'Class not found', status: 404, code: ClassProblemCode.notFound });
}

export function createMockAdminClassesApi(options: MockOptions | { db: MockDb }): AdminClassesApi {
  const db = 'db' in options ? options.db : createMockDb(options);

  /** What the API does with a save request: check it, then build the stored row. */
  function applySave(request: unknown, existing?: StoredClass): StoredClass {
    db.assertSavesWork();
    const parsed = SaveAdminClassRequest.safeParse(request);
    if (!parsed.success) {
      throw new ApiError({
        title: 'The class is not valid',
        status: 400,
        code: VALIDATION_FAILED,
        errors: fieldErrorsFromIssues(parsed.error.issues),
      });
    }
    const data = parsed.data;
    if (data.subjectId && !SAMPLE_SUBJECTS.some((subject) => subject.id === data.subjectId)) {
      throw new ApiError({
        title: 'Subject not found',
        status: 400,
        code: ClassProblemCode.subjectNotFound,
        errors: [{ field: 'subjectId', code: 'invalid' }],
      });
    }

    const timestamp = db.now().toISOString();
    const stillPublished = data.status === 'published' && existing?.status === 'published';
    return {
      id: existing?.id ?? db.newId(),
      title: data.title,
      subjectId: data.subjectId,
      mediaType: data.mediaType,
      // Stream ids are case-insensitive; store them the way Cloudflare shows them.
      mediaRef: data.mediaType === 'video' ? (data.mediaRef?.toLowerCase() ?? null) : data.mediaRef,
      thumbnailRef: data.thumbnailRef,
      accessLevel: data.accessLevel,
      status: data.status,
      publishedAt:
        data.status === 'published' ? (stillPublished ? existing.publishedAt : timestamp) : null,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
    };
  }

  return {
    async listClasses() {
      await db.settle();
      return db
        .read()
        .classes.map(toAdminClass)
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
    },

    async getClass(classId) {
      await db.settle();
      const found = db.read().classes.find((stored) => stored.id === classId);
      if (!found) throw classNotFound();
      return toAdminClass(found);
    },

    async createClass(request) {
      await db.settle();
      return toAdminClass(
        db.update((state) => {
          const created = applySave(request);
          state.classes.push(created);
          return created;
        }),
      );
    },

    async updateClass(classId, request) {
      await db.settle();
      return toAdminClass(
        db.update((state) => {
          const index = state.classes.findIndex((stored) => stored.id === classId);
          const existing = state.classes[index];
          if (!existing) throw classNotFound();
          const updated = applySave(request, existing);
          state.classes[index] = updated;
          return updated;
        }),
      );
    },

    async listSubjects() {
      await db.settle();
      return SAMPLE_SUBJECTS.map((subject) => ({ ...subject }));
    },
  };
}
