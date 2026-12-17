import { SaveAdminClassRequest } from '@suffa/contracts/media';
import { describe, expect, it } from 'vitest';
import { emptyClassForm, saveResult, toSaveRequest } from './form';

describe('class form helpers', () => {
  it('sends empty inputs as null, so a title-only draft is valid', () => {
    const request = toSaveRequest(
      { ...emptyClassForm, title: 'New class', mediaRef: '  ' },
      'draft',
    );
    expect(request).toMatchObject({ subjectId: null, mediaRef: null, accessLevel: null });
    expect(SaveAdminClassRequest.safeParse(request).success).toBe(true);
  });

  it('the same empty form cannot be published', () => {
    const request = toSaveRequest({ ...emptyClassForm, title: 'New class' }, 'published');
    const result = SaveAdminClassRequest.safeParse(request);
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path.join('.'));
    expect(fields).toEqual(expect.arrayContaining(['subjectId', 'mediaRef', 'accessLevel']));
  });

  it('names the result of each kind of save', () => {
    expect(saveResult(null, 'draft')).toBe('draftSaved');
    expect(saveResult('draft', 'published')).toBe('published');
    expect(saveResult('published', 'published')).toBe('changesSaved');
    expect(saveResult('published', 'draft')).toBe('movedToDraft');
  });
});
