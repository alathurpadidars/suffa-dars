'use client';

import {
  type AdminClass,
  CLASS_TITLE_MAX,
  type ClassStatus,
  REF_MAX,
  SaveAdminClassRequest,
} from '@suffa/contracts/media';
import { Button, ChoiceGroup, describedBy, Field, Input, Notice, Select } from '@suffa/ui';
import { ArrowLeft, AudioLines, Video } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useRef, useState } from 'react';
import { type FieldErrors, type Resolver, useForm } from 'react-hook-form';
import type { z } from 'zod';
import { getPathname, Link } from '@/i18n/navigation';
import {
  CLASS_FORM_FIELDS,
  type ClassFormField,
  type ClassFormValues,
  emptyClassForm,
  isClassFormField,
  type SaveResult,
  saveResult,
  toFormValues,
  toSaveRequest,
} from '@/lib/admin-classes/form';
import { useAdminClass, useSaveAdminClass, useSubjectOptions } from '@/lib/admin-classes/queries';
import { ApiError, toApiError } from '@/lib/api/api-error';
import { useRelativeTime } from '@/lib/format';
import { ClassStatusBadge } from './class-labels';
import { LoadErrorPanel } from './query-states';

/** Add class (classId null) or Edit class. */
export function ClassEditor({ classId }: { classId: string | null }) {
  return classId === null ? <ClassForm initial={null} /> : <ExistingClass classId={classId} />;
}

function ExistingClass({ classId }: { classId: string }) {
  const t = useTranslations('media.classes.form');
  const query = useAdminClass(classId);

  // Once the class is loaded, keep the form mounted even if a background refresh
  // fails, so typed changes are never thrown away.
  if (query.data) return <ClassForm key={classId} initial={query.data} />;

  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    return (
      <EditorFrame title={notFound ? t('notFoundTitle') : t('titleEdit')}>
        {notFound ? (
          <p className="text-[15px] text-muted">{t('notFoundBody')}</p>
        ) : (
          <LoadErrorPanel title={t('loadError')} onRetry={() => void query.refetch()} />
        )}
      </EditorFrame>
    );
  }

  return (
    <EditorFrame title={t('titleEdit')}>
      <p className="text-[15px] text-muted">{t('loading')}</p>
    </EditorFrame>
  );
}

function EditorFrame(props: { title: ReactNode; meta?: ReactNode; children: ReactNode }) {
  const t = useTranslations('media.classes.form');
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href="/admin/classes"
          className="inline-flex min-h-9 items-center gap-1.5 self-start rounded-full bg-brand-tint ps-2.5 pe-3.5 text-sm font-semibold text-brand hover:bg-brand-soft"
        >
          <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
          {t('back')}
        </Link>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
          {props.title}
        </h1>
        {props.meta}
      </div>
      {props.children}
    </div>
  );
}

/** Zod issues from the contract schema, as react-hook-form errors (message = stable code). */
function toFormErrors(issues: readonly z.core.$ZodIssue[]): FieldErrors<ClassFormValues> {
  const errors: FieldErrors<ClassFormValues> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? '');
    if (isClassFormField(field) && !errors[field]) {
      errors[field] = { type: issue.code, message: issue.message };
    }
  }
  return errors;
}

function useClassErrorText() {
  const t = useTranslations('media.classes.form.errors');
  return (field: ClassFormField, code: string | undefined): string | undefined => {
    switch (code) {
      case undefined:
        return undefined;
      case 'required':
        if (field === 'title') return t('titleRequired');
        if (field === 'subjectId') return t('subjectIdRequired');
        if (field === 'mediaRef') return t('mediaRefRequired');
        if (field === 'accessLevel') return t('accessLevelRequired');
        return t('invalid');
      case 'too_long':
        return t('tooLong', { max: field === 'title' ? CLASS_TITLE_MAX : REF_MAX });
      case 'invalid_video_ref':
        return t('invalidVideoRef');
      case 'invalid_audio_ref':
        return t('invalidAudioRef');
      case 'invalid_image_ref':
        return t('invalidImageRef');
      default:
        return t('invalid');
    }
  };
}

function ClassForm({ initial }: { initial: AdminClass | null }) {
  const t = useTranslations('media.classes.form');
  const tc = useTranslations('media.classes');
  const format = useFormatter();
  const since = useRelativeTime();
  const locale = useLocale();
  const errorText = useClassErrorText();
  const subjects = useSubjectOptions();
  const save = useSaveAdminClass();

  const [saved, setSaved] = useState<AdminClass | null>(initial);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const [rejectedFor, setRejectedFor] = useState<ClassStatus | null>(null);
  const [savingAs, setSavingAs] = useState<ClassStatus | null>(null);

  // Which button was pressed decides the rules: a draft needs a title, publishing
  // needs everything. Both rule sets come from the shared contract schema.
  const intent = useRef<ClassStatus>('draft');
  const resolver: Resolver<ClassFormValues> = (values) => {
    const parsed = SaveAdminClassRequest.safeParse(toSaveRequest(values, intent.current));
    return parsed.success
      ? { values, errors: {} }
      : { values: {}, errors: toFormErrors(parsed.error.issues) };
  };

  const form = useForm<ClassFormValues>({
    defaultValues: initial ? toFormValues(initial) : emptyClassForm,
    resolver,
    reValidateMode: 'onChange',
  });
  const { errors, isDirty } = form.formState;
  const mediaType = form.watch('mediaType');
  const isPublished = saved?.status === 'published';

  function submit(status: ClassStatus) {
    if (savingAs) return;
    intent.current = status;
    setResult(null);
    setFailure(null);
    setRejectedFor(null);

    void form.handleSubmit(
      async (values) => {
        const request = SaveAdminClassRequest.parse(toSaveRequest(values, status));
        setSavingAs(status);
        try {
          const next = await save.mutateAsync({ classId: saved?.id ?? null, request });
          if (!saved) {
            // The new class now has an address: refresh or share it to come back.
            const href = getPathname({ href: `/admin/classes/${next.id}`, locale });
            window.history.replaceState(null, '', href);
          }
          setResult(saveResult(saved?.status ?? null, next.status));
          setSaved(next);
          form.reset(toFormValues(next));
        } catch (error) {
          const apiError = toApiError(error);
          const fieldErrors = apiError.fieldErrors.filter((item) => isClassFormField(item.field));
          if (fieldErrors.length > 0) {
            // The API disagreed with a field: show it at the field, like our own checks.
            for (const item of fieldErrors) {
              form.setError(item.field as ClassFormField, { type: 'api', message: item.code });
            }
            setRejectedFor(status);
          } else {
            setFailure(apiError);
          }
        } finally {
          setSavingAs(null);
        }
      },
      () => setRejectedFor(status),
    )();
  }

  const fieldName = (field: ClassFormField) => t(`fieldNames.${field}`);
  const invalidFields = CLASS_FORM_FIELDS.filter((field) => errors[field]);
  const errorOf = (field: ClassFormField) => errorText(field, errors[field]?.message);

  // Keep the saved subject selectable even if it is no longer offered.
  const subjectOptions = [...(subjects.data ?? [])];
  if (saved?.subject && !subjectOptions.some((subject) => subject.id === saved.subject?.id)) {
    subjectOptions.push(saved.subject);
  }

  const resultTitle: Record<SaveResult, string> = {
    draftSaved: t('result.draftSaved'),
    published: t('result.published'),
    changesSaved: t('result.changesSaved'),
    movedToDraft: t('result.movedToDraft'),
  };

  const meta = saved ? (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
      <ClassStatusBadge status={saved.status} />
      <span>{t('lastSaved', { when: since(saved.updatedAt) })}</span>
      {isDirty ? <span className="font-medium text-warning">{t('unsaved')}</span> : null}
    </div>
  ) : (
    <p className="max-w-prose text-[15px] text-muted">{t('descriptionNew')}</p>
  );

  const titleId = 'class-title';
  const subjectId = 'class-subject';
  const mediaRefId = 'class-media-ref';
  const thumbnailId = 'class-thumbnail';

  const subjectHint = subjects.isError ? t('subjectLoadError') : t('subjectHint');
  const mediaRefHint = mediaType === 'audio' ? t('mediaRefHintAudio') : t('mediaRefHintVideo');

  return (
    <EditorFrame title={saved ? t('titleEdit') : t('titleNew')} meta={meta}>
      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="flex max-w-3xl flex-col gap-8 rounded-[20px] border border-line/70 bg-paper shadow-card px-5 py-6 sm:px-8 sm:py-8"
      >
        <div className="flex flex-col gap-6">
          <Field
            id={titleId}
            label={t('titleLabel')}
            hint={t('titleHint')}
            error={errorOf('title')}
          >
            <Input
              id={titleId}
              autoComplete="off"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={describedBy(titleId, { hint: true, error: errors.title })}
              {...form.register('title')}
            />
          </Field>

          <Field
            id={subjectId}
            label={t('subjectLabel')}
            hint={subjectHint}
            error={errorOf('subjectId')}
          >
            <Select
              id={subjectId}
              disabled={subjects.isPending && subjectOptions.length === 0}
              aria-invalid={errors.subjectId ? true : undefined}
              aria-describedby={describedBy(subjectId, { hint: true, error: errors.subjectId })}
              {...form.register('subjectId')}
            >
              <option value="">
                {subjects.isPending && subjectOptions.length === 0
                  ? t('subjectLoading')
                  : t('subjectPlaceholder')}
              </option>
              {subjectOptions.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.title}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <hr className="border-line" />

        <div className="flex flex-col gap-6">
          <ChoiceGroup
            id="class-media-type"
            legend={t('mediaTypeLabel')}
            error={errorOf('mediaType')}
            inputProps={form.register('mediaType')}
            choices={[
              {
                value: 'video',
                label: tc('mediaType.video'),
                icon: <Video aria-hidden="true" className="size-4 text-muted" />,
              },
              {
                value: 'audio',
                label: tc('mediaType.audio'),
                icon: <AudioLines aria-hidden="true" className="size-4 text-muted" />,
              },
            ]}
          />

          <Field
            id={mediaRefId}
            label={t('mediaRefLabel')}
            hint={mediaRefHint}
            error={errorOf('mediaRef')}
          >
            <Input
              id={mediaRefId}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={errors.mediaRef ? true : undefined}
              aria-describedby={describedBy(mediaRefId, { hint: true, error: errors.mediaRef })}
              {...form.register('mediaRef')}
            />
          </Field>

          <Field
            id={thumbnailId}
            label={t('thumbnailLabel')}
            hint={t('thumbnailHint')}
            error={errorOf('thumbnailRef')}
          >
            <Input
              id={thumbnailId}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={errors.thumbnailRef ? true : undefined}
              aria-describedby={describedBy(thumbnailId, {
                hint: true,
                error: errors.thumbnailRef,
              })}
              {...form.register('thumbnailRef')}
            />
          </Field>
        </div>

        <hr className="border-line" />

        <ChoiceGroup
          id="class-access"
          legend={t('accessLabel')}
          hint={t('accessHint')}
          error={errorOf('accessLevel')}
          inputProps={form.register('accessLevel')}
          choices={[
            { value: 'free', label: tc('access.free'), description: t('accessFreeHint') },
            {
              value: 'enrolled',
              label: tc('access.enrolled'),
              description: t('accessEnrolledHint'),
            },
          ]}
        />

        <div className="flex flex-col gap-4 border-t border-line pt-6">
          <div role="status" aria-live="polite">
            {result && !isDirty ? (
              <Notice tone="success" title={resultTitle[result]}>
                <span className="flex flex-wrap gap-x-5 gap-y-1">
                  <Link
                    href="/admin/classes"
                    className="font-medium text-brand underline underline-offset-4"
                  >
                    {t('result.backToClasses')}
                  </Link>
                  <Link
                    href="/admin/classes/new"
                    className="font-medium text-brand underline underline-offset-4"
                  >
                    {t('result.addAnother')}
                  </Link>
                </span>
              </Notice>
            ) : null}
          </div>

          <div role="alert">
            {rejectedFor && invalidFields.length > 0 ? (
              <Notice
                tone="danger"
                title={t(rejectedFor === 'published' ? 'invalid.publish' : 'invalid.draft', {
                  fields: format.list(invalidFields.map(fieldName), { type: 'conjunction' }),
                })}
              />
            ) : null}
            {failure ? (
              <Notice tone="danger" title={t('saveFailed.title')}>
                <p>{t('saveFailed.body')}</p>
                <p className="mt-1 text-sm text-muted">
                  {t('saveFailed.code', { code: failure.code })}
                </p>
              </Notice>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              aria-disabled={savingAs ? true : undefined}
              onClick={() => submit('draft')}
            >
              {savingAs === 'draft'
                ? t('actions.saving')
                : isPublished
                  ? t('actions.moveToDraft')
                  : t('actions.saveDraft')}
            </Button>
            <Button aria-disabled={savingAs ? true : undefined} onClick={() => submit('published')}>
              {savingAs === 'published'
                ? isPublished
                  ? t('actions.saving')
                  : t('actions.publishing')
                : isPublished
                  ? t('actions.saveChanges')
                  : t('actions.publish')}
            </Button>
          </div>
        </div>
      </form>
    </EditorFrame>
  );
}
