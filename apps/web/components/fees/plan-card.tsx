import type { Plan } from '@suffa/contracts/catalogue';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Icon } from '@/components/home/icons';
import { formatMoney, planSavingMinor } from '@/lib/plans';

// One fee plan as the approved website prototype draws it (design/prototypes/website,
// the "plan" card of the home page and the fees page). Everything it shows comes from a
// catalogue API Plan: how many months it pays for, the price, the list price and the saving.
// No 'use client': it renders in Server Components and in client components alike.
//
// Worded so it promises nothing that is not decided (docs/decision-log.md): one payment for
// the months the plan names. Nothing about paying again, renewing (open, D-03), a yearly
// total or tax (TODO(lead), D-04). The prototype's "Most chosen" badge is left out: no
// decision says which plan to feature.

type PlanCardProps = {
  plan: Plan;
  /** What the plan includes, already translated, one line each. */
  features?: readonly string[];
  /** The call to action at the bottom, such as a link to choose the plan. */
  action?: ReactNode;
};

export function PlanCard({ plan, features = [], action }: PlanCardProps) {
  const t = useTranslations('site.plans');
  const locale = useLocale();
  const money = (amountMinor: number) => formatMoney(amountMinor, plan.currency, locale);
  const savingMinor = planSavingMinor(plan);

  return (
    <div className="flex h-full flex-col gap-1.5 rounded-[26px] border border-line bg-paper px-6 py-7">
      <h3 className="font-display text-lg leading-[1.15] font-bold">
        {t('title', { months: plan.months })}
      </h3>
      <p className="mt-2.5 font-display text-[40px] leading-none font-bold">
        {money(plan.priceMinor)}{' '}
        <small className="font-sans text-[15px] font-medium text-muted">
          {t('forMonths', { months: plan.months })}
        </small>
      </p>
      {savingMinor > 0 ? (
        <span>
          <s className="text-[15px] text-muted">
            <span className="sr-only">{t('listPrice')} </span>
            {money(plan.listPriceMinor)}
          </s>{' '}
          <span className="text-[15px] font-semibold text-accent-ink">
            {t('save', { amount: money(savingMinor) })}
          </span>
        </span>
      ) : null}
      {features.length > 0 ? (
        <ul className="mt-3.5 mb-5 grid gap-2 text-[15px]">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Icon name="check" strokeWidth={2} className="mt-[3px] size-[18px] text-accent-ink" />
              {feature}
            </li>
          ))}
        </ul>
      ) : null}
      {action ? <div className="mt-auto grid">{action}</div> : null}
    </div>
  );
}
