'use client';

import { AdmissionsProblemCode, SaveProfileRequest } from '@suffa/contracts/admissions';
import { STUDENT_NAME_MAX } from '@suffa/contracts/students';
import {
  Button,
  ChoiceGroup,
  describedBy,
  Field,
  FieldError,
  Input,
  Notice,
  Select,
} from '@suffa/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { toApiError } from '@/lib/api/api-error';
import { studentApi } from '@/lib/api/student';
import { firebaseAuth } from '@/lib/auth/firebase';
import {
  countryOfPhone,
  type DetailsForm,
  detailsRequest,
  PRIVACY_POLICY_VERSION,
  signUpStep,
} from '@/lib/auth/sign-up';
import { COUNTRIES } from '@/lib/countries';
import { check, type FieldCodes, toFieldCodes } from '@/lib/form-errors';
import { useCountryName } from '@/lib/format';
import { learnKeys, useMyProfile } from '@/lib/learn/queries';
import { INDIAN_STATES, KERALA_DISTRICTS } from '@/lib/regions';
import { StepHeading } from './sign-in-flow';

const KNOWN_ERRORS = ['required', 'invalid', 'invalid_phone', 'too_long'] as const;
const FIELDS = ['fullName', 'gender', 'country', 'state', 'district', 'place', 'whatsapp'];

function useErrorText() {
  const t = useTranslations('auth.errors');
  return (code: string | undefined) =>
    code
      ? t(
          (KNOWN_ERRORS as readonly string[]).includes(code)
            ? (code as (typeof KNOWN_ERRORS)[number])
            : 'invalid',
        )
      : undefined;
}

/**
 * After the Firebase sign-in (#36): a new student agrees to the privacy policy
 * and fills in "Your details"; a student who has not agreed to the current
 * policy version only ticks it. Then `onDone`.
 */
export function SignUpDetails(props: { onDone: () => void }) {
  const profile = useMyProfile();
  const step = profile.isSuccess ? signUpStep(profile.data) : null;
  const { onDone } = props;

  useEffect(() => {
    if (step === 'done') onDone();
  }, [step, onDone]);

  if (profile.isError) return <LoadError onRetry={() => void profile.refetch()} />;
  if (step === 'details') return <DetailsStep />;
  if (step === 'consent') return <ConsentStep />;
  return <Loading />;
}

/** Saves the consent and, when given, the profile; then asks for the profile again. */
function useSaveSignUp() {
  const queryClient = useQueryClient();
  return async (profile?: SaveProfileRequest) => {
    await studentApi().acceptPolicy({ policy: 'privacy_policy', version: PRIVACY_POLICY_VERSION });
    if (profile) await studentApi().saveProfile(profile);
    await queryClient.invalidateQueries({ queryKey: learnKeys.profile });
  };
}

function AgreeBox(props: {
  checked: boolean;
  error: string | null;
  onChange: (on: boolean) => void;
}) {
  const t = useTranslations('auth.details');
  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex min-h-9 items-start gap-2">
        <input
          id="sign-up-agree"
          type="checkbox"
          checked={props.checked}
          aria-invalid={props.error ? true : undefined}
          aria-describedby={describedBy('sign-up-agree', { error: props.error })}
          onChange={(event) => props.onChange(event.target.checked)}
          className="mt-1 size-4 accent-brand"
        />
        <label htmlFor="sign-up-agree" className="text-[15px] text-ink">
          {t.rich('agree', {
            link: (chunks: ReactNode) => (
              <Link href="/privacy" target="_blank" className="font-semibold text-brand underline">
                {chunks}
              </Link>
            ),
          })}
        </label>
      </span>
      {props.error ? <FieldError id="sign-up-agree">{props.error}</FieldError> : null}
    </div>
  );
}

function FailedNotice({ show }: { show: boolean }) {
  const te = useTranslations('auth.errors');
  if (!show) return null;
  return (
    <Notice tone="danger" role="alert" title={te('failedTitle')} className="mb-5">
      {te('failedBody')}
    </Notice>
  );
}

function ConsentStep() {
  const t = useTranslations('auth.details');
  const save = useSaveSignUp();
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!agreed) {
      setAgreeError(t('agreeRequired'));
      document.getElementById('sign-up-agree')?.focus();
      return;
    }
    setAgreeError(null);
    setFailed(false);
    setBusy(true);
    try {
      await save();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <StepHeading title={t('consentTitle')} body={t('consentBody')} />
      <FailedNotice show={failed} />
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        <AgreeBox checked={agreed} error={agreeError} onChange={setAgreed} />
        <Button type="submit" variant="accent" aria-disabled={busy || undefined}>
          {busy ? t('saving') : t('agreeSave')}
        </Button>
      </form>
    </>
  );
}

function DetailsStep() {
  const t = useTranslations('auth.details');
  const tg = useTranslations('common.labels.gender');
  const errorText = useErrorText();
  const countryName = useCountryName();
  const save = useSaveSignUp();
  const [form, setForm] = useState<DetailsForm>(() => {
    const phone = firebaseAuth().currentUser?.phoneNumber ?? '';
    const country = countryOfPhone(phone);
    return {
      fullName: '',
      gender: '',
      country,
      state: country === 'IN' ? 'Kerala' : '',
      district: '',
      place: '',
      whatsapp: phone,
    };
  });
  const [errors, setErrors] = useState<FieldCodes>({});
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState<string | null>(null);
  const [genderLocked, setGenderLocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const set = (change: Partial<DetailsForm>) => setForm((current) => ({ ...current, ...change }));

  function focusFirst(codes: FieldCodes) {
    const first = FIELDS.find((field) => codes[field]);
    const target = document.getElementById(`sign-up-${first}`);
    (target?.querySelector('input') ?? target)?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setFailed(false);
    setGenderLocked(false);
    const checked = check(SaveProfileRequest, detailsRequest(form));
    setAgreeError(agreed ? null : t('agreeRequired'));
    if (!checked.ok) {
      setErrors(checked.errors);
      focusFirst(checked.errors);
      return;
    }
    setErrors({});
    if (!agreed) {
      document.getElementById('sign-up-agree')?.focus();
      return;
    }
    setBusy(true);
    try {
      await save(checked.data);
    } catch (caught) {
      const error = toApiError(caught);
      if (error.code === AdmissionsProblemCode.genderLocked) setGenderLocked(true);
      else if (error.fieldErrors.length > 0) {
        const codes = toFieldCodes(error.fieldErrors);
        setErrors(codes);
        focusFirst(codes);
      } else setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const inIndia = form.country === 'IN';
  const inKerala = inIndia && form.state === 'Kerala';
  const textField = (name: 'fullName' | 'place' | 'whatsapp', label: string, input: ReactNode) => (
    <Field id={`sign-up-${name}`} label={label} hint={hintOf(name)} error={errorText(errors[name])}>
      {input}
    </Field>
  );
  function hintOf(name: string) {
    if (name === 'fullName') return t('fullNameHint');
    if (name === 'whatsapp') return t('whatsappHint');
    return undefined;
  }
  const inputProps = (name: keyof DetailsForm) => ({
    id: `sign-up-${name}`,
    value: form[name],
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': describedBy(`sign-up-${name}`, {
      hint: Boolean(hintOf(name)),
      error: errors[name],
    }),
    onChange: (event: { target: { value: string } }) => set({ [name]: event.target.value }),
  });

  return (
    <>
      <StepHeading title={t('title')} body={t('body')} />
      <FailedNotice show={failed} />
      {genderLocked ? (
        <Notice tone="danger" role="alert" title={t('genderLockedTitle')} className="mb-5">
          {t('genderLockedBody')}
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        {textField(
          'fullName',
          t('fullName'),
          <Input
            {...inputProps('fullName')}
            autoComplete="name"
            maxLength={STUDENT_NAME_MAX + 20}
          />,
        )}
        <ChoiceGroup
          id="sign-up-gender"
          legend={t('gender')}
          hint={t('genderHint')}
          error={errorText(errors.gender)}
          value={form.gender}
          choices={[
            { value: 'male', label: tg('male') },
            { value: 'female', label: tg('female') },
          ]}
          inputProps={{
            name: 'gender',
            onChange: (event) => set({ gender: event.target.value as 'male' | 'female' }),
          }}
        />
        <Field id="sign-up-country" label={t('country')} error={errorText(errors.country)}>
          <Select
            {...inputProps('country')}
            autoComplete="country"
            onChange={(event) =>
              set({
                country: event.target.value,
                state: event.target.value === 'IN' ? 'Kerala' : '',
                district: '',
              })
            }
          >
            {COUNTRIES.map((item) => (
              <option key={item.code} value={item.code}>
                {countryName(item.code)}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="sign-up-state" label={t('state')} error={errorText(errors.state)}>
            {inIndia ? (
              <Select
                {...inputProps('state')}
                onChange={(event) => set({ state: event.target.value, district: '' })}
              >
                {INDIAN_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </Select>
            ) : (
              <Input {...inputProps('state')} autoComplete="address-level1" />
            )}
          </Field>
          <Field id="sign-up-district" label={t('district')} error={errorText(errors.district)}>
            {inKerala ? (
              <Select {...inputProps('district')}>
                <option value="">{t('chooseDistrict')}</option>
                {KERALA_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </Select>
            ) : (
              <Input {...inputProps('district')} />
            )}
          </Field>
        </div>
        {textField(
          'place',
          t('place'),
          <Input {...inputProps('place')} autoComplete="address-level2" />,
        )}
        {textField(
          'whatsapp',
          t('whatsapp'),
          <Input
            {...inputProps('whatsapp')}
            type="tel"
            inputMode="tel"
            dir="ltr"
            placeholder="+"
          />,
        )}
        <AgreeBox checked={agreed} error={agreeError} onChange={setAgreed} />
        <Button type="submit" variant="accent" aria-disabled={busy || undefined}>
          {busy ? t('saving') : t('save')}
        </Button>
      </form>
    </>
  );
}
