import type { AccessLevel, AdminClass, ClassStatus, MediaType } from '@suffa/contracts/media';

/** What the Add / Edit form holds. Inputs are strings; '' means empty. */
export type ClassFormValues = {
  title: string;
  subjectId: string;
  mediaType: MediaType;
  mediaRef: string;
  thumbnailRef: string;
  accessLevel: AccessLevel | '';
};

export type ClassFormField = keyof ClassFormValues;

export const CLASS_FORM_FIELDS: readonly ClassFormField[] = [
  'title',
  'subjectId',
  'mediaType',
  'mediaRef',
  'thumbnailRef',
  'accessLevel',
];

export function isClassFormField(value: string): value is ClassFormField {
  return (CLASS_FORM_FIELDS as readonly string[]).includes(value);
}

export const emptyClassForm: ClassFormValues = {
  title: '',
  subjectId: '',
  mediaType: 'video',
  mediaRef: '',
  thumbnailRef: '',
  accessLevel: '',
};

export function toFormValues(item: AdminClass): ClassFormValues {
  return {
    title: item.title,
    subjectId: item.subject?.id ?? '',
    mediaType: item.mediaType,
    mediaRef: item.mediaRef ?? '',
    thumbnailRef: item.thumbnailRef ?? '',
    accessLevel: item.accessLevel ?? '',
  };
}

/**
 * The request body for "save with this status", before validation. Empty inputs
 * become null; the contract schema trims and checks the rest.
 */
export function toSaveRequest(values: ClassFormValues, status: ClassStatus) {
  const orNull = (value: string | null | undefined) =>
    value == null || value.trim() === '' ? null : value;
  return {
    status,
    title: values.title,
    subjectId: orNull(values.subjectId),
    mediaType: values.mediaType,
    mediaRef: orNull(values.mediaRef),
    thumbnailRef: orNull(values.thumbnailRef),
    accessLevel: orNull(values.accessLevel),
  };
}

export type SaveResult = 'draftSaved' | 'published' | 'changesSaved' | 'movedToDraft';

/** Which result message to show after a save, from the status before and after. */
export function saveResult(before: ClassStatus | null, after: ClassStatus): SaveResult {
  if (before === 'published') return after === 'published' ? 'changesSaved' : 'movedToDraft';
  return after === 'published' ? 'published' : 'draftSaved';
}
