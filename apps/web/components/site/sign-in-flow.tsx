'use client';

import type { CodeChannel, SendCodeResponse } from '@suffa/contracts/learner';
import {
  CompleteProfileRequest,
  LearnerProblemCode,
  OTP_LENGTH,
  SendCodeRequest,
  VerifyCodeRequest,
} from '@suffa/contracts/learner';
import { STUDENT_NAME_MAX } from '@suffa/contracts/students';
import { Button, ChoiceGroup, cn, describedBy, Field, Input, Notice, Select } from '@suffa/ui';
import { CircleCheck, Mail, MessageCircle, Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { FlowWaves } from '@/components/brand/flow-waves';
import { Wordmark } from '@/components/wordmark';
import { useRouter } from '@/i18n/navigation';
import { toApiError } from '@/lib/api/api-error';
import { apiMode } from '@/lib/api/mode';
import { COUNTRIES, toE164 } from '@/lib/countries';
import { check, type FieldCodes } from '@/lib/form-errors';
import { useCountryName } from '@/lib/format';
import {
  useCompleteProfile,
  useMe,
  useResetAfterAccountChange,
  useSendCode,
  useVerifyCode,
} from '@/lib/learn/queries';
import { FirebaseSignIn } from './firebase-sign-in';
import { SignUpDetails } from './sign-up-details';

type Step =
  | { name: 'start' }
  | { name: 'code'; sent: SendCodeResponse; phone: string | null; country: string }
  | { name: 'profile'; phone: string | null; country: string };

const KNOWN_ERRORS = ['required', 'invalid', 'invalid_phone', 'invalid_email', 'too_long'] as const;

function useErrorText() {
  const t = useTranslations('auth.errors');
  return (code: string | undefined) => {
    if (!code) return undefined;
    return t(
      (KNOWN_ERRORS as readonly string[]).includes(code)
        ? (code as (typeof KNOWN_ERRORS)[number])
        : 'invalid',
    );
  };
}

/**
 * One flow for sign-in and registration (docs/14 P1): a code by WhatsApp, SMS or
 * email, then a short profile for a new account. The API decides whether the
 * account is new; this screen only follows its answer.
 */
export function SignInFlow({ next, register }: { next: string; register: boolean }) {
  const t = useTranslations('auth');
  const router = useRouter();
  const me = useMe();
  const resetAfterSignIn = useResetAfterAccountChange();
  const [step, setStep] = useState<Step>({ name: 'start' });
  const [signedIn, setSignedIn] = useState(false);

  // Already signed in: go straight on.
  useEffect(() => {
    if (me.data && step.name === 'start') router.replace(next);
  }, [me.data, step.name, next, router]);

  return (
    <div className="page-glow">
      <div className="mx-auto grid max-w-5xl gap-0 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:py-16">
        <div className="surface-sig surface-dark relative isolate hidden overflow-hidden rounded-s-[28px] p-10 lg:flex lg:flex-col lg:justify-between">
          <FlowWaves />
          <div className="relative">
            <Wordmark tone="dark" />
          </div>
          <ul className="relative flex flex-col gap-4 text-[15px] text-on-dark">
            {(['account', 'free', 'learn'] as const).map((key) => (
              <li key={key} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/25">
                  <CircleCheck aria-hidden="true" className="size-4 text-accent-light" />
                </span>
                <SiteStepText stepKey={key} />
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[28px] border border-line/70 bg-paper px-5 py-8 shadow-card sm:px-10 lg:rounded-s-none lg:border-s-0">
          {apiMode() === 'http' ? (
            // The real API: Firebase sign-in (SMS, email, Google), then our session (#36).
            signedIn ? (
              // Then the privacy policy and "Your details", when not done yet.
              <SignUpDetails onDone={() => router.replace(next)} />
            ) : (
              <FirebaseSignIn
                register={register}
                onSignedIn={async () => {
                  // "Signed out" was cached before the sign-in: ask the API again.
                  await resetAfterSignIn();
                  setSignedIn(true);
                }}
              />
            )
          ) : step.name === 'start' ? (
            <StartStep register={register} onSent={setStep} />
          ) : step.name === 'code' ? (
            <CodeStep
              step={step}
              onBack={() => setStep({ name: 'start' })}
              onNewAccount={() =>
                setStep({ name: 'profile', phone: step.phone, country: step.country })
              }
              onSignedIn={() => router.replace(next)}
            />
          ) : (
            <ProfileStep step={step} onDone={() => router.replace(next)} />
          )}
          <p className="sr-only" aria-live="polite">
            {step.name === 'code'
              ? t('code.title')
              : step.name === 'profile'
                ? t('profile.title')
                : ''}
          </p>
        </div>
      </div>
    </div>
  );
}

function SiteStepText({ stepKey }: { stepKey: 'account' | 'free' | 'learn' }) {
  const t = useTranslations('site.home.how');
  return (
    <span>
      <strong className="block font-semibold text-white">{t(`${stepKey}.title`)}</strong>
      {t(`${stepKey}.body`)}
    </span>
  );
}

export function StepHeading(props: { title: string; body: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink">{props.title}</h1>
      <span aria-hidden="true" className="title-rule-light" />
      <p className="text-[15px] text-muted">{props.body}</p>
    </div>
  );
}

function StartStep(props: { register: boolean; onSent: (step: Step) => void }) {
  const t = useTranslations('auth.start');
  const te = useTranslations('auth.errors');
  const errorText = useErrorText();
  const countryName = useCountryName();
  const send = useSendCode();
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [country, setCountry] = useState('IN');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FieldCodes>({});
  const [failed, setFailed] = useState(false);
  const [channel, setChannel] = useState<CodeChannel | null>(null);

  async function sendCode(chosen: CodeChannel) {
    if (send.isPending) return;
    setFailed(false);
    const e164 = toE164(country, phone);
    const request =
      chosen === 'email' ? { channel: chosen, email } : { channel: chosen, phone: e164 };
    const checked = check(SendCodeRequest, request);
    if (!checked.ok) {
      setErrors(checked.errors);
      document.getElementById(chosen === 'email' ? 'sign-in-email' : 'sign-in-phone')?.focus();
      return;
    }
    setErrors({});
    setChannel(chosen);
    try {
      const sent = await send.mutateAsync(checked.data);
      props.onSent({
        name: 'code',
        sent,
        phone: chosen === 'email' ? null : e164,
        country: chosen === 'email' ? 'IN' : country,
      });
    } catch {
      setFailed(true);
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void sendCode(method === 'email' ? 'email' : 'whatsapp');
  };
  const busy = (which: CodeChannel) => send.isPending && channel === which;

  return (
    <>
      <StepHeading title={props.register ? t('registerTitle') : t('title')} body={t('body')} />
      {failed ? (
        <Notice tone="danger" role="alert" title={te('failedTitle')} className="mb-5">
          {te('failedBody')}
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        <fieldset className="flex flex-col">
          <legend className="mb-1.5 text-[15px] font-medium text-ink">{t('methodLabel')}</legend>
          <div className="grid grid-cols-2 rounded-full bg-brand-tint p-1">
            {(
              [
                { value: 'phone', label: t('byPhone'), Icon: Smartphone },
                { value: 'email', label: t('byEmail'), Icon: Mail },
              ] as const
            ).map(({ value, label, Icon }) => (
              <label
                key={value}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-[15px] font-semibold text-muted',
                  'hover:text-brand has-checked:bg-paper has-checked:text-brand has-checked:shadow-card',
                  'has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-brand',
                )}
              >
                <input
                  type="radio"
                  name="sign-in-method"
                  value={value}
                  checked={method === value}
                  onChange={() => {
                    setMethod(value);
                    setErrors({});
                  }}
                  className="sr-only"
                />
                <Icon aria-hidden="true" className="size-4" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {method === 'phone' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
              <Field id="sign-in-country" label={t('country')}>
                <Select
                  id="sign-in-country"
                  value={country}
                  autoComplete="tel-country-code"
                  onChange={(event) => setCountry(event.target.value)}
                >
                  {COUNTRIES.map((item) => (
                    <option key={item.code} value={item.code}>
                      +{item.dial} {countryName(item.code)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                id="sign-in-phone"
                label={t('phone')}
                hint={t('phoneHint')}
                error={errorText(errors.phone)}
              >
                <Input
                  id="sign-in-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  dir="ltr"
                  value={phone}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={describedBy('sign-in-phone', {
                    hint: true,
                    error: errors.phone,
                  })}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </Field>
            </div>
            <div className="flex flex-col gap-3">
              <Button type="submit" variant="accent" aria-disabled={send.isPending || undefined}>
                <MessageCircle aria-hidden="true" className="size-[1.125rem]" />
                {busy('whatsapp') ? t('sending') : t('sendWhatsApp')}
              </Button>
              <Button
                variant="secondary"
                aria-disabled={send.isPending || undefined}
                onClick={() => void sendCode('sms')}
              >
                {busy('sms') ? t('sending') : t('sendSms')}
              </Button>
            </div>
          </>
        ) : (
          <>
            <Field id="sign-in-email" label={t('email')} error={errorText(errors.email)}>
              <Input
                id="sign-in-email"
                type="email"
                autoComplete="email"
                dir="ltr"
                value={email}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describedBy('sign-in-email', { error: errors.email })}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Button type="submit" variant="accent" aria-disabled={send.isPending || undefined}>
              <Mail aria-hidden="true" className="size-[1.125rem]" />
              {busy('email') ? t('sending') : t('sendEmail')}
            </Button>
          </>
        )}
      </form>

      <div className="mt-6 flex flex-col gap-2 border-t border-line pt-6">
        {/* TODO(auth): Google sign-in through Firebase Authentication (ADR 0012). */}
        <Button variant="secondary" disabled aria-describedby="google-soon">
          {t('google')}
        </Button>
        <p id="google-soon" className="text-sm text-muted">
          {t('googleSoon')}
        </p>
      </div>
    </>
  );
}

function CodeStep(props: {
  step: Extract<Step, { name: 'code' }>;
  onBack: () => void;
  onNewAccount: () => void;
  onSignedIn: () => void;
}) {
  const t = useTranslations('auth.code');
  const te = useTranslations('auth.errors');
  const verify = useVerifyCode();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (verify.isPending) return;
    setFailed(false);
    const checked = check(VerifyCodeRequest, { challengeId: props.step.sent.challengeId, code });
    if (!checked.ok) {
      setError(checked.errors.code === 'required' ? te('required') : te('code'));
      document.getElementById('sign-in-code')?.focus();
      return;
    }
    setError(null);
    try {
      const result = await verify.mutateAsync(checked.data);
      if (result.result === 'needs_profile') props.onNewAccount();
      else props.onSignedIn();
    } catch (caught) {
      if (toApiError(caught).code === LearnerProblemCode.codeInvalid) {
        setError(te('code'));
        document.getElementById('sign-in-code')?.focus();
      } else {
        setFailed(true);
      }
    }
  }

  return (
    <>
      <StepHeading title={t('title')} body={t('body', { sentTo: props.step.sent.sentTo })} />
      {failed ? (
        <Notice tone="danger" role="alert" title={te('failedTitle')} className="mb-5">
          {te('failedBody')}
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        <Field id="sign-in-code" label={t('label')} hint={t('devHint')} error={error ?? undefined}>
          <Input
            id="sign-in-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            dir="ltr"
            autoFocus
            value={code}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy('sign-in-code', { hint: true, error })}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
            className="max-w-48 text-center font-display text-xl tracking-[0.4em] tabular-nums"
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="accent" aria-disabled={verify.isPending || undefined}>
            {verify.isPending ? t('verifying') : t('verify')}
          </Button>
          <Button variant="quiet" onClick={props.onBack}>
            {t('change')}
          </Button>
        </div>
      </form>
    </>
  );
}

function ProfileStep(props: { step: Extract<Step, { name: 'profile' }>; onDone: () => void }) {
  const t = useTranslations('auth.profile');
  const te = useTranslations('auth.errors');
  const tg = useTranslations('common.labels.gender');
  const errorText = useErrorText();
  const countryName = useCountryName();
  const complete = useCompleteProfile();
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<'' | 'male' | 'female'>('');
  const [country, setCountry] = useState(props.step.country);
  const [whatsapp, setWhatsapp] = useState('');
  const [errors, setErrors] = useState<FieldCodes>({});
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (complete.isPending) return;
    setFailed(false);
    const typed = whatsapp.replace(/[\s()-]/g, '');
    const checked = check(CompleteProfileRequest, {
      fullName,
      gender: gender || undefined,
      country,
      // Empty means "the number I signed in with", when there is one.
      whatsapp: typed || props.step.phone,
    });
    if (!checked.ok) {
      setErrors(checked.errors);
      const first = ['fullName', 'gender', 'country', 'whatsapp'].find(
        (field) => checked.errors[field],
      );
      const target = document.getElementById(`profile-${first}`);
      (target?.querySelector('input') ?? target)?.focus();
      return;
    }
    setErrors({});
    try {
      await complete.mutateAsync(checked.data);
      props.onDone();
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <StepHeading title={t('title')} body={t('body')} />
      {failed ? (
        <Notice tone="danger" role="alert" title={te('failedTitle')} className="mb-5">
          {te('failedBody')}
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        <Field
          id="profile-fullName"
          label={t('fullName')}
          hint={t('fullNameHint')}
          error={errorText(errors.fullName)}
        >
          <Input
            id="profile-fullName"
            autoComplete="name"
            maxLength={STUDENT_NAME_MAX + 20}
            value={fullName}
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={describedBy('profile-fullName', {
              hint: true,
              error: errors.fullName,
            })}
            onChange={(event) => setFullName(event.target.value)}
          />
        </Field>
        <ChoiceGroup
          id="profile-gender"
          legend={t('gender')}
          hint={t('genderHint')}
          error={errorText(errors.gender)}
          value={gender}
          choices={[
            { value: 'male', label: tg('male') },
            { value: 'female', label: tg('female') },
          ]}
          inputProps={{
            name: 'gender',
            onChange: (event) => setGender(event.target.value as 'male' | 'female'),
          }}
        />
        <Field id="profile-country" label={t('country')} error={errorText(errors.country)}>
          <Select
            id="profile-country"
            value={country}
            autoComplete="country"
            onChange={(event) => setCountry(event.target.value)}
          >
            {COUNTRIES.map((item) => (
              <option key={item.code} value={item.code}>
                {countryName(item.code)}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          id="profile-whatsapp"
          label={t('whatsapp')}
          hint={t('whatsappHint')}
          error={errorText(errors.whatsapp)}
        >
          <Input
            id="profile-whatsapp"
            type="tel"
            inputMode="tel"
            dir="ltr"
            placeholder="+"
            value={whatsapp}
            aria-invalid={errors.whatsapp ? true : undefined}
            aria-describedby={describedBy('profile-whatsapp', {
              hint: true,
              error: errors.whatsapp,
            })}
            onChange={(event) => setWhatsapp(event.target.value)}
          />
        </Field>
        <Button type="submit" variant="accent" aria-disabled={complete.isPending || undefined}>
          {complete.isPending ? t('saving') : t('save')}
        </Button>
      </form>
    </>
  );
}
