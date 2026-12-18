'use client';

import { PhoneE164 } from '@suffa/contracts/common';
import { Button, describedBy, Field, Input, Notice, Select } from '@suffa/ui';
import type { ConfirmationResult } from 'firebase/auth';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import {
  confirmSmsCode,
  type SignInProblem,
  sendSmsCode,
  signInProblem,
  signInWithGoogle,
} from '@/lib/auth/sign-in';
import { COUNTRIES, toE164 } from '@/lib/countries';
import { useCountryName } from '@/lib/format';
import { StepHeading } from './sign-in-flow';

const SMS_BUTTON = 'sign-in-send-sms';

/** The screen's words for a failed step (auth.firebase.problems). */
function ProblemNotice({ problem }: { problem: SignInProblem | null }) {
  const t = useTranslations('auth.firebase.problems');
  const te = useTranslations('auth.errors');
  if (!problem || problem === 'cancelled') return null;
  return (
    <Notice tone="danger" role="alert" title={te('failedTitle')} className="mb-5">
      {t(problem)}
    </Notice>
  );
}

/**
 * Sign-in with the real API (#36): an SMS code or Google, both through Firebase
 * Authentication (the emulator in development). Shown when the website uses the
 * SUFFA API (NEXT_PUBLIC_API_MODE=http).
 */
export function FirebaseSignIn(props: { register: boolean; onSignedIn: () => void }) {
  const [confirmation, setConfirmation] = useState<{
    result: ConfirmationResult;
    sentTo: string;
  } | null>(null);
  return confirmation ? (
    <SmsCodeStep
      confirmation={confirmation.result}
      sentTo={confirmation.sentTo}
      onBack={() => setConfirmation(null)}
      onSignedIn={props.onSignedIn}
    />
  ) : (
    <PhoneOrGoogleStep
      register={props.register}
      onSent={(result, sentTo) => setConfirmation({ result, sentTo })}
      onSignedIn={props.onSignedIn}
    />
  );
}

function PhoneOrGoogleStep(props: {
  register: boolean;
  onSent: (result: ConfirmationResult, sentTo: string) => void;
  onSignedIn: () => void;
}) {
  const t = useTranslations('auth.start');
  const te = useTranslations('auth.errors');
  const countryName = useCountryName();
  const [country, setCountry] = useState('IN');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'sms' | 'google' | null>(null);
  const [problem, setProblem] = useState<SignInProblem | null>(null);

  async function sendCode(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setProblem(null);
    const e164 = toE164(country, phone);
    if (!PhoneE164.safeParse(e164).success) {
      setPhoneError(phone.trim() ? te('invalid_phone') : te('required'));
      document.getElementById('sign-in-phone')?.focus();
      return;
    }
    setPhoneError(null);
    setBusy('sms');
    try {
      props.onSent(await sendSmsCode(e164, SMS_BUTTON), e164);
    } catch (error) {
      setProblem(signInProblem(error));
    } finally {
      setBusy(null);
    }
  }

  async function google() {
    if (busy) return;
    setProblem(null);
    setBusy('google');
    try {
      await signInWithGoogle();
      props.onSignedIn();
    } catch (error) {
      setProblem(signInProblem(error));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <StepHeading title={props.register ? t('registerTitle') : t('title')} body={t('body')} />
      <ProblemNotice problem={problem} />
      <form noValidate onSubmit={sendCode} className="flex flex-col gap-6">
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
          <Field id="sign-in-phone" label={t('phone')} error={phoneError ?? undefined}>
            <Input
              id="sign-in-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              dir="ltr"
              value={phone}
              aria-invalid={phoneError ? true : undefined}
              aria-describedby={describedBy('sign-in-phone', { error: phoneError })}
              onChange={(event) => setPhone(event.target.value)}
            />
          </Field>
        </div>
        <Button
          id={SMS_BUTTON}
          type="submit"
          variant="accent"
          aria-disabled={busy !== null || undefined}
        >
          {busy === 'sms' ? t('sending') : t('sendSms')}
        </Button>
      </form>
      <div className="mt-6 flex flex-col gap-2 border-t border-line pt-6">
        <Button variant="secondary" aria-disabled={busy !== null || undefined} onClick={google}>
          {t('google')}
        </Button>
      </div>
    </>
  );
}

function SmsCodeStep(props: {
  confirmation: ConfirmationResult;
  sentTo: string;
  onBack: () => void;
  onSignedIn: () => void;
}) {
  const t = useTranslations('auth.code');
  const tf = useTranslations('auth.firebase');
  const te = useTranslations('auth.errors');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<SignInProblem | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setProblem(null);
    if (!/^\d{6}$/.test(code)) {
      setError(code ? te('code') : te('required'));
      document.getElementById('sign-in-code')?.focus();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await confirmSmsCode(props.confirmation, code);
      props.onSignedIn();
    } catch (caught) {
      const found = signInProblem(caught);
      if (found === 'wrongCode') {
        setError(te('code'));
        document.getElementById('sign-in-code')?.focus();
      } else {
        setProblem(found);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <StepHeading title={t('title')} body={t('body', { sentTo: props.sentTo })} />
      <ProblemNotice problem={problem} />
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        <Field
          id="sign-in-code"
          label={t('label')}
          hint={tf('emulatorHint')}
          error={error ?? undefined}
        >
          <Input
            id="sign-in-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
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
          <Button type="submit" variant="accent" aria-disabled={busy || undefined}>
            {busy ? t('verifying') : t('verify')}
          </Button>
          <Button variant="quiet" onClick={props.onBack}>
            {t('change')}
          </Button>
        </div>
      </form>
    </>
  );
}
