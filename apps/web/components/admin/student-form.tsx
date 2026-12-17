'use client';

import { trackOf } from '@suffa/contracts/common';
import { CreateStudentRequest, STUDENT_NAME_MAX } from '@suffa/contracts/students';
import {
  Button,
  buttonClasses,
  ChoiceGroup,
  describedBy,
  Field,
  Input,
  Notice,
  Select,
} from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { useCanSeeWomenTrack, useCreateStudent } from '@/lib/admin/queries';
import { toApiError } from '@/lib/api/api-error';
import { COUNTRIES, toE164 } from '@/lib/countries';
import { check, type FieldCodes, toFieldCodes } from '@/lib/form-errors';
import { useCountryName } from '@/lib/format';
import { useCourses } from '@/lib/site/queries';

type Values = {
  fullName: string;
  gender: '' | 'male' | 'female';
  phoneCountry: string;
  phone: string;
  whatsappSame: boolean;
  whatsapp: string;
  email: string;
  country: string;
  countryTouched: boolean;
  courseId: string;
  source: 'manual' | 'scholarship';
};

const initial: Values = {
  fullName: '',
  gender: '',
  phoneCountry: 'IN',
  phone: '',
  whatsappSame: true,
  whatsapp: '',
  email: '',
  country: 'IN',
  countryTouched: false,
  courseId: '',
  source: 'manual',
};

/** The request body before validation. Empty optional inputs become null. */
function toRequest(values: Values) {
  const phone = toE164(values.phoneCountry, values.phone);
  const typedWhatsapp = values.whatsapp.replace(/[\s()-]/g, '');
  return {
    fullName: values.fullName,
    gender: values.gender || undefined,
    phone,
    whatsapp: values.whatsappSame ? phone || null : typedWhatsapp || null,
    email: values.email.trim() || null,
    country: values.country,
    courseId: values.courseId || null,
    source: values.source,
  };
}

const FIELD_ORDER = ['fullName', 'gender', 'phone', 'whatsapp', 'email', 'country', 'courseId'];

export function StudentForm() {
  const t = useTranslations('admin.studentForm');
  const tg = useTranslations('common.labels.gender');
  const router = useRouter();
  const countryName = useCountryName();
  const courses = useCourses();
  const canSeeWomen = useCanSeeWomenTrack();
  const create = useCreateStudent();

  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<FieldCodes>({});
  const [failure, setFailure] = useState<'failed' | 'forbidden' | null>(null);

  const set = (change: Partial<Values>) => setValues((current) => ({ ...current, ...change }));
  const errorOf = (field: string) => {
    const code = errors[field];
    if (!code) return undefined;
    const known = [
      'required',
      'invalid',
      'invalid_phone',
      'invalid_email',
      'too_long',
      'taken',
      'wrong_track',
    ] as const;
    return t(
      `errors.${(known as readonly string[]).includes(code) ? (code as (typeof known)[number]) : 'invalid'}`,
    );
  };

  const track = values.gender ? trackOf(values.gender) : null;
  const courseOptions = (courses.data ?? []).filter(
    (course) => track === null || course.audience === 'all' || course.audience === track,
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (create.isPending) return;
    setFailure(null);

    const checked = check(CreateStudentRequest, toRequest(values));
    if (!checked.ok) {
      setErrors(checked.errors);
      focusFirstError(checked.errors);
      return;
    }
    setErrors({});
    try {
      const student = await create.mutateAsync(checked.data);
      router.push({ pathname: `/admin/students/${student.id}`, query: { added: '1' } });
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.fieldErrors.length > 0) {
        const codes = toFieldCodes(apiError.fieldErrors);
        setErrors(codes);
        focusFirstError(codes);
      } else {
        setFailure(apiError.status === 403 ? 'forbidden' : 'failed');
      }
    }
  }

  const invalid = FIELD_ORDER.filter((field) => errors[field]);

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex max-w-3xl flex-col gap-7 rounded-[20px] border border-line/70 bg-paper shadow-card px-5 py-6 sm:px-8 sm:py-8"
    >
      {invalid.length > 0 ? <Notice tone="danger" role="alert" title={t('checkTitle')} /> : null}
      {failure ? (
        <Notice
          tone="danger"
          role="alert"
          title={failure === 'forbidden' ? t('forbiddenTitle') : t('failedTitle')}
        >
          {failure === 'forbidden' ? t('forbiddenBody') : t('failedBody')}
        </Notice>
      ) : null}

      <Field
        id="student-fullName"
        label={t('fullName')}
        hint={t('fullNameHint')}
        error={errorOf('fullName')}
      >
        <Input
          id="student-fullName"
          value={values.fullName}
          maxLength={STUDENT_NAME_MAX + 20}
          autoComplete="off"
          aria-invalid={errors.fullName ? true : undefined}
          aria-describedby={describedBy('student-fullName', { hint: true, error: errors.fullName })}
          onChange={(event) => set({ fullName: event.target.value })}
        />
      </Field>

      <ChoiceGroup
        id="student-gender"
        legend={t('gender')}
        hint={canSeeWomen ? t('genderHint') : `${t('genderHint')} ${t('genderNoWomen')}`}
        error={errorOf('gender')}
        value={values.gender}
        choices={[
          { value: 'male', label: tg('male') },
          { value: 'female', label: tg('female') },
        ]}
        inputProps={{
          name: 'gender',
          onChange: (event) => {
            const gender = event.target.value as Values['gender'];
            const nextTrack = gender ? trackOf(gender) : null;
            const keep = (courses.data ?? []).some(
              (course) =>
                course.id === values.courseId &&
                (course.audience === 'all' || course.audience === nextTrack),
            );
            set({ gender, courseId: keep ? values.courseId : '' });
          },
        }}
      />

      <div className="grid gap-4 sm:grid-cols-[15rem_minmax(0,1fr)]">
        <Field id="student-phoneCountry" label={t('phoneCountry')}>
          <Select
            id="student-phoneCountry"
            value={values.phoneCountry}
            onChange={(event) =>
              set({
                phoneCountry: event.target.value,
                country: values.countryTouched ? values.country : event.target.value,
              })
            }
          >
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.code}>
                +{country.dial} {countryName(country.code)}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="student-phone" label={t('phone')} hint={t('phoneHint')} error={errorOf('phone')}>
          <Input
            id="student-phone"
            type="tel"
            inputMode="tel"
            dir="ltr"
            autoComplete="off"
            value={values.phone}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describedBy('student-phone', { hint: true, error: errors.phone })}
            onChange={(event) => set({ phone: event.target.value })}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-3">
        <span className="flex min-h-9 items-center gap-2">
          <input
            id="student-whatsappSame"
            type="checkbox"
            checked={values.whatsappSame}
            onChange={(event) => set({ whatsappSame: event.target.checked })}
            className="size-4 accent-brand"
          />
          <label htmlFor="student-whatsappSame" className="text-[15px] text-ink">
            {t('whatsappSame')}
          </label>
        </span>
        {values.whatsappSame ? null : (
          <Field
            id="student-whatsapp"
            label={t('whatsapp')}
            hint={t('whatsappHint')}
            error={errorOf('whatsapp')}
          >
            <Input
              id="student-whatsapp"
              type="tel"
              inputMode="tel"
              dir="ltr"
              autoComplete="off"
              placeholder="+"
              value={values.whatsapp}
              aria-invalid={errors.whatsapp ? true : undefined}
              aria-describedby={describedBy('student-whatsapp', {
                hint: true,
                error: errors.whatsapp,
              })}
              onChange={(event) => set({ whatsapp: event.target.value })}
            />
          </Field>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="student-email" label={t('email')} hint={t('emailHint')} error={errorOf('email')}>
          <Input
            id="student-email"
            type="email"
            dir="ltr"
            autoComplete="off"
            value={values.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy('student-email', { hint: true, error: errors.email })}
            onChange={(event) => set({ email: event.target.value })}
          />
        </Field>
        <Field id="student-country" label={t('country')} error={errorOf('country')}>
          <Select
            id="student-country"
            value={values.country}
            onChange={(event) => set({ country: event.target.value, countryTouched: true })}
          >
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.code}>
                {countryName(country.code)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field
        id="student-courseId"
        label={t('course')}
        hint={t('courseHint')}
        error={errorOf('courseId')}
      >
        <Select
          id="student-courseId"
          value={values.courseId}
          aria-invalid={errors.courseId ? true : undefined}
          aria-describedby={describedBy('student-courseId', { hint: true, error: errors.courseId })}
          onChange={(event) => set({ courseId: event.target.value })}
        >
          <option value="">{t('noCourse')}</option>
          {courseOptions.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </Select>
      </Field>

      {values.courseId ? (
        <ChoiceGroup
          id="student-source"
          legend={t('source')}
          choices={[
            { value: 'manual', label: t('sourceManual'), description: t('sourceManualHint') },
            {
              value: 'scholarship',
              label: t('sourceScholarship'),
              description: t('sourceScholarshipHint'),
            },
          ]}
          value={values.source}
          inputProps={{
            name: 'source',
            onChange: (event) => set({ source: event.target.value as Values['source'] }),
          }}
        />
      ) : null}

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        <Button type="submit" aria-disabled={create.isPending || undefined}>
          {create.isPending ? t('saving') : t('save')}
        </Button>
        <Link href="/admin/students" className={buttonClasses({ variant: 'secondary' })}>
          {t('cancel')}
        </Link>
      </div>
    </form>
  );
}

function focusFirstError(errors: FieldCodes) {
  const first = FIELD_ORDER.find((field) => errors[field]);
  if (!first) return;
  // A radio group is focused through its first radio.
  const target =
    document.getElementById(`student-${first}`)?.querySelector<HTMLElement>('input') ??
    document.getElementById(`student-${first}`);
  target?.focus();
}
