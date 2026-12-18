'use client';

import { CreateEnrolmentRequest, type Enrolment } from '@suffa/contracts/admissions';
import type { Course, Plan } from '@suffa/contracts/catalogue';
import { Button, buttonClasses, cn, Notice } from '@suffa/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type FormEvent, type ReactNode, useState } from 'react';
import { EmptyState, LoadError, Loading, Panel } from '@/components/states';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { ApiError, toApiError } from '@/lib/api/api-error';
import { studentApi } from '@/lib/api/student';
import { check } from '@/lib/form-errors';
import { useMoney } from '@/lib/format';
import { isPaymentWaiting } from '@/lib/learn/my-course';
import { isSignedOut, learnKeys, useMyEnrolments, useMyPayments } from '@/lib/learn/queries';
import { type ApplyProblem, applyProblem, planSaving } from '@/lib/payments/apply';
import { openCheckout } from '@/lib/payments/razorpay';
import { useCourse } from '@/lib/site/queries';

/**
 * Apply (#37): choose the subjects and a plan, then pay with Razorpay Checkout.
 * The result page reads the payment's status from the API; this page never
 * decides that a payment worked (AGENTS.md rule 5).
 */
export function ApplyFlow({ code }: { code: string }) {
  const t = useTranslations('learn.apply');
  const pathname = usePathname();
  const course = useCourse(code);
  const enrolments = useMyEnrolments();
  const payments = useMyPayments();

  let body: ReactNode;
  if (isSignedOut(enrolments.error) || isSignedOut(payments.error)) {
    body = (
      <EmptyState
        title={t('signedOutTitle')}
        body={t('signedOutBody')}
        action={
          <Link
            href={{ pathname: '/sign-in', query: { next: pathname } }}
            className={buttonClasses({ variant: 'primary' })}
          >
            {t('signIn')}
          </Link>
        }
      />
    );
  } else if (course.error instanceof ApiError && course.error.status === 404) {
    body = <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />;
  } else if (course.isError || enrolments.isError || payments.isError) {
    body = (
      <LoadError
        onRetry={() => {
          void course.refetch();
          void enrolments.refetch();
          void payments.refetch();
        }}
      />
    );
  } else if (!course.data || !enrolments.data || !payments.data) {
    body = <Loading />;
  } else {
    const existing = enrolments.data.find((item) => item.course.id === course.data.id);
    const waiting = existing ? isPaymentWaiting(existing, payments.data) : false;
    if (course.data.isFree) {
      body = (
        <GoOn title={t('freeTitle')} body={t('freeBody')} href="/learn" link={t('openLearning')} />
      );
    } else if (existing && existing.status !== 'pending_payment') {
      body = (
        <GoOn
          title={t('alreadyTitle')}
          body={t('alreadyBody')}
          href="/learn/my-course"
          link={t('openMyCourse')}
        />
      );
    } else if (waiting) {
      body = (
        <GoOn
          tone="warning"
          title={t('waitingTitle')}
          body={t('waitingBody')}
          href="/learn/my-course"
          link={t('openMyCourse')}
        />
      );
    } else {
      body = <ChoosePlan course={course.data} existing={existing ?? null} />;
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {course.data ? t('titleFor', { course: course.data.title }) : t('title')}
        </h1>
        <span aria-hidden="true" className="title-rule-light" />
        <p className="text-[15px] text-muted">{t('description')}</p>
      </div>
      {body}
    </div>
  );
}

function GoOn(props: {
  title: string;
  body: string;
  href: string;
  link: string;
  tone?: 'success' | 'warning';
}) {
  return (
    <Notice tone={props.tone ?? 'success'} role="status" title={props.title}>
      <p>{props.body}</p>
      <Link
        href={props.href}
        className="mt-2 inline-block font-semibold text-brand underline-offset-4 hover:underline"
      >
        {props.link}
      </Link>
    </Notice>
  );
}

type Problem = ApplyProblem | 'closed' | 'checkoutFailed' | 'checkoutNotLoaded';

function ChoosePlan({ course, existing }: { course: Course; existing: Enrolment | null }) {
  const t = useTranslations('learn.apply');
  const money = useMoney();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [subjectIds, setSubjectIds] = useState<string[]>(
    existing ? existing.subjects.map((subject) => subject.id) : course.subjects.map((s) => s.id),
  );
  const [planId, setPlanId] = useState<string>(
    course.plans.find((plan) => plan.id === existing?.plan.id)?.id ?? '',
  );
  const [errors, setErrors] = useState<{ subjectIds?: string; planId?: string }>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const chosen = course.plans.find((plan) => plan.id === planId);

  async function pay(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setProblem(null);
    const checked = check(CreateEnrolmentRequest, {
      courseId: course.id,
      planId: planId || undefined,
      subjectIds,
    });
    if (!checked.ok) {
      setErrors({ subjectIds: checked.errors.subjectIds, planId: checked.errors.planId });
      document
        .getElementById(checked.errors.subjectIds ? 'apply-subjects' : 'apply-plans')
        ?.focus();
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      // Choosing again before paying changes the same place (admissions test C6).
      const enrolment = await studentApi().enrol(checked.data);
      const started = await studentApi().startPayment(enrolment.id);
      let end: Awaited<ReturnType<typeof openCheckout>>;
      try {
        end = await openCheckout(started, { name: 'SUFFA Online Dars', description: course.title });
      } catch {
        setProblem('checkoutNotLoaded');
        return;
      }
      if (end.kind === 'paid') {
        // The API checks Checkout's signature; the status still comes from the webhook.
        await studentApi()
          .checkoutResult(started.payment.id, end.result)
          .catch(() => undefined);
        router.push(`/learn/payments/${started.payment.id}`);
      } else {
        setProblem(end.kind === 'failed' ? 'checkoutFailed' : 'closed');
      }
    } catch (caught) {
      setProblem(applyProblem(toApiError(caught).code));
    } finally {
      setBusy(false);
      void queryClient.invalidateQueries({ queryKey: learnKeys.enrolments });
      void queryClient.invalidateQueries({ queryKey: learnKeys.payments });
    }
  }

  return (
    <form noValidate onSubmit={pay} className="flex flex-col gap-6">
      {problem ? <ProblemNotice problem={problem} next={`/learn/apply/${course.code}`} /> : null}
      <Panel title={t('subjectsTitle')}>
        <fieldset
          id="apply-subjects"
          tabIndex={-1}
          aria-describedby="apply-subjects-hint"
          className="flex flex-col gap-2"
        >
          <legend className="sr-only">{t('subjectsTitle')}</legend>
          <p id="apply-subjects-hint" className="text-sm text-muted">
            {t('subjectsHint')}
          </p>
          {errors.subjectIds ? (
            <p className="text-sm font-medium text-danger">{t('chooseSubject')}</p>
          ) : null}
          {course.subjects.map((subject) => (
            <label
              key={subject.id}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper px-3.5 has-checked:border-brand-bright has-checked:bg-brand-tint"
            >
              <input
                type="checkbox"
                checked={subjectIds.includes(subject.id)}
                onChange={(event) => {
                  const on = event.target.checked;
                  setSubjectIds((ids) =>
                    on ? [...ids, subject.id] : ids.filter((id) => id !== subject.id),
                  );
                  if (on) setErrors((e) => ({ ...e, subjectIds: undefined }));
                }}
                className="size-4 accent-brand"
              />
              <span className="font-semibold text-ink">{subject.title}</span>
            </label>
          ))}
        </fieldset>
      </Panel>
      <Panel title={t('plansTitle')}>
        <fieldset id="apply-plans" tabIndex={-1} className="flex flex-col gap-2">
          <legend className="sr-only">{t('plansTitle')}</legend>
          {errors.planId ? (
            <p className="text-sm font-medium text-danger">{t('choosePlan')}</p>
          ) : null}
          {course.plans.length === 0 ? <p className="text-sm text-muted">{t('noPlans')}</p> : null}
          {course.plans.map((plan) => (
            <PlanChoice
              key={plan.id}
              plan={plan}
              checked={plan.id === planId}
              onChoose={() => {
                setPlanId(plan.id);
                setErrors((e) => ({ ...e, planId: undefined }));
              }}
            />
          ))}
        </fieldset>
      </Panel>
      <div className="flex flex-col gap-2">
        <Button type="submit" variant="accent" aria-disabled={busy || undefined}>
          {busy
            ? t('paying')
            : chosen
              ? t('payAmount', { amount: money(chosen.priceMinor) })
              : t('pay')}
        </Button>
        <p className="text-sm text-muted">{t('payHint')}</p>
      </div>
    </form>
  );
}

function PlanChoice(props: { plan: Plan; checked: boolean; onChoose: () => void }) {
  const t = useTranslations('learn.apply');
  const money = useMoney();
  const saving = planSaving(props.plan);
  return (
    <label
      className={cn(
        'flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3.5 py-3',
        'has-checked:border-brand-bright has-checked:bg-brand-tint',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand',
      )}
    >
      <span className="flex items-center gap-3">
        <input
          type="radio"
          name="plan"
          checked={props.checked}
          onChange={props.onChoose}
          className="size-4 accent-brand"
        />
        <span className="font-semibold text-ink">{t('months', { count: props.plan.months })}</span>
      </span>
      <span className="flex flex-col items-end">
        <span className="font-display text-lg font-bold text-brand">
          {money(props.plan.priceMinor)}
        </span>
        {saving ? (
          <span className="text-sm text-muted">
            <span className="sr-only">{t('wasPrice')} </span>
            <s>{money(props.plan.listPriceMinor)}</s> · {t('save', { amount: money(saving) })}
          </span>
        ) : null}
      </span>
    </label>
  );
}

function ProblemNotice({ problem, next }: { problem: Problem; next: string }) {
  const t = useTranslations('learn.apply.problems');
  const tone = problem === 'closed' ? 'warning' : 'danger';
  return (
    <Notice tone={tone} role="alert" title={t(`${problem}.title`)}>
      <p>{t(`${problem}.body`)}</p>
      {problem === 'needsDetails' ? (
        <Link
          href={{ pathname: '/sign-in', query: { next } }}
          className="mt-2 inline-block font-semibold text-brand underline-offset-4 hover:underline"
        >
          {t('needsDetails.link')}
        </Link>
      ) : null}
    </Notice>
  );
}
