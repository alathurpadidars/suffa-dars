import { cn, pillClasses } from '@suffa/ui';
import Image from 'next/image';
import { getFormatter, getTranslations } from 'next-intl/server';
import appIcon from '@/assets/brand/suffa-icon.png';
import { StarField } from '@/components/site/pattern';
import { Link } from '@/i18n/navigation';
import { apiMode } from '@/lib/api/mode';
import { SAMPLE_PLANS, SAMPLE_WEEK, SUBJECTS, subjectColour } from '@/lib/site/home-sample';
import { Icon, type IconName, PlayIcon } from './icons';
import { band, gradientBlue, h2Class, leadClass, Pill, SectionHead, wrap } from './parts';
import { StoreButtons } from './store-buttons';

/** "Chat with the ustad for each subject", with a sample chat. */
export async function DoubtsSection() {
  const t = await getTranslations('site.home.doubts');
  const ts = await getTranslations('site.home.subjects');
  const features: { key: 'type' | 'speak' | 'voice' | 'notify'; icon: IconName }[] = [
    { key: 'type', icon: 'chat' },
    { key: 'speak', icon: 'wave' },
    { key: 'voice', icon: 'mic' },
    { key: 'notify', icon: 'bell' },
  ];
  const bars = [8, 14, 20, 11, 18, 22, 9, 16, 12, 19, 8, 15];

  return (
    <section id="doubts" aria-labelledby="doubts-title" className={`${band} pt-0`}>
      <div className={`${wrap} grid grid-cols-2 items-center gap-12 max-[900px]:grid-cols-1`}>
        <div>
          <Pill>{t('pill')}</Pill>
          <h2 id="doubts-title" className={`${h2Class} mt-3`}>
            {t('title')}
          </h2>
          <p className={leadClass}>{t('lead')}</p>
          <ul className="mt-7 grid gap-3.5">
            {features.map(({ key, icon }) => (
              <li key={key} className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-brand-soft text-brand-ink">
                  <Icon name={icon} />
                </span>
                <span className="text-[15px] text-muted">
                  <b className="block font-semibold">{t(`${key}.title`)}</b>
                  {t(`${key}.body`)}
                </span>
              </li>
            ))}
          </ul>
          {/* TODO: the Ask a doubt page is built in a later step of the website rebuild. */}
          <Link href="/doubts" className={pillClasses({ variant: 'solid', className: 'mt-6' })}>
            {t('action')}
          </Link>
        </div>
        {/* A picture of the chat: the ustad's reply is a placeholder (CLAUDE.md rule 1). */}
        <figure
          aria-label={t('chatLabel')}
          className="flex flex-col gap-2.5 rounded-[28px] border border-line bg-paper p-[18px]"
        >
          <div className="mb-1.5 grid grid-cols-4 gap-2 max-[420px]:grid-cols-2">
            {SUBJECTS.map(({ id, colour }, index) => (
              <span
                key={id}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5 text-center text-[12.5px] font-semibold',
                  index === 0 ? 'border-brand bg-brand-soft' : 'border-line',
                )}
              >
                <span
                  className="relative grid size-[38px] place-items-center rounded-full text-white after:absolute after:end-0 after:bottom-0 after:size-2.5 after:rounded-full after:bg-accent after:shadow-[0_0_0_2px_var(--suffa-paper)]"
                  style={{ background: colour }}
                >
                  <Icon name="user" className="size-[18px]" />
                </span>
                {ts(`${id}.short`)}
              </span>
            ))}
          </div>
          <p
            className={`max-w-[80%] self-end rounded-[18px] rounded-ee-[6px] px-3.5 py-2.5 text-[15px] text-white ${gradientBlue}`}
          >
            {t('question')}
            <small className="mt-0.5 block text-xs opacity-75">{t('questionTime')}</small>
          </p>
          <p className="max-w-[80%] self-start rounded-[18px] rounded-es-[6px] bg-band px-3.5 py-2.5 text-[15px]">
            {t('reply')}
            <small className="mt-0.5 block text-xs opacity-75">
              <span className="font-bold text-[#a86a00]">{t('sampleReply')}</span> ·{' '}
              {t('replyTime')}
            </small>
          </p>
          <div
            className={`flex max-w-[80%] items-center gap-2.5 self-end rounded-[18px] rounded-ee-[6px] px-3.5 py-2.5 text-[15px] text-white ${gradientBlue}`}
          >
            <PlayIcon />
            <span aria-hidden="true" className="flex h-[22px] items-center gap-[3px]">
              {bars.map((height, index) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
                  key={index}
                  className="w-[3px] rounded-[3px] bg-white/75"
                  style={{ height }}
                />
              ))}
            </span>
            <span>{t('voiceLength')}</span>
          </div>
          <div className="mt-1.5 flex gap-2">
            <span className="flex h-12 flex-1 items-center justify-between rounded-3xl border border-line ps-4 pe-1.5 text-[15px] text-muted">
              {t('placeholder')}
              <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-brand-ink">
                <Icon name="wave" />
              </span>
            </span>
            <span
              className={`grid size-12 place-items-center rounded-full text-white ${gradientBlue}`}
            >
              <Icon name="mic" />
            </span>
          </div>
        </figure>
      </div>
    </section>
  );
}

/**
 * "One fee covers the whole course". The prices are the prototype's samples and appear
 * only with the development mock; a production build says the fee is to be announced.
 */
export async function FeesSection() {
  const t = await getTranslations('site.home.fees');
  const format = await getFormatter();
  const sample = apiMode() === 'mock';
  // Paise in, rupees out, e.g. 89900 -> "₹899". Display only (CLAUDE.md rule 4).
  const money = (amountMinor: number) =>
    format.number(amountMinor / 100, {
      style: 'currency',
      currency: 'INR',
      trailingZeroDisplay: 'stripIfInteger',
    });

  return (
    <section id="fees" aria-labelledby="fees-title" className={`${band} bg-band`}>
      <div className={wrap}>
        <SectionHead
          id="fees-title"
          title={t('title')}
          lead={t('lead')}
          action={
            <Link href="/fees" className={pillClasses({ variant: 'outline' })}>
              {t('details')}
            </Link>
          }
        />
        <ul className="grid grid-cols-3 gap-[18px] max-[900px]:grid-cols-1">
          {SAMPLE_PLANS.map((plan) => (
            <li
              key={plan.id}
              className={cn(
                'relative flex flex-col gap-1.5 rounded-[26px] bg-paper px-6 py-7',
                plan.best ? 'border-2 border-brand' : 'border border-line',
              )}
            >
              {plan.best ? (
                <span className="absolute -top-[13px] start-6 rounded-full bg-brand px-3 py-1 text-[13px] font-semibold text-white">
                  {t('best')}
                </span>
              ) : null}
              <h3 className="font-display text-lg leading-[1.15] font-bold">
                {t(`plans.${plan.id}`)}
              </h3>
              {sample ? (
                <>
                  <p className="mt-2.5 font-display text-[40px] leading-none font-bold">
                    {money(plan.amountMinor)}{' '}
                    <small className="font-sans text-[15px] font-medium text-muted">
                      {plan.timesAYear > 1
                        ? t('timesAYear', { count: plan.timesAYear })
                        : t('once')}
                    </small>
                  </p>
                  {plan.regularMinor > plan.amountMinor ? (
                    <span>
                      <s className="text-[15px] text-muted">{money(plan.regularMinor)}</s>{' '}
                      <span className="text-[15px] font-semibold text-accent-ink">
                        {t('save', { amount: money(plan.regularMinor - plan.amountMinor) })}
                      </span>
                    </span>
                  ) : (
                    <span className="text-[15px] text-muted">{t('payAsYouGo')}</span>
                  )}
                </>
              ) : (
                <p className="mt-2.5 font-display text-2xl leading-tight font-bold">
                  {t('toBeAnnounced')}
                </p>
              )}
              <ul className="mt-3.5 mb-5 grid gap-2 text-[15px]">
                {(['subjects', 'live', 'receipts'] as const).map((key) => (
                  <li key={key} className="flex items-start gap-2">
                    <Icon
                      name="check"
                      strokeWidth={2}
                      className="mt-[3px] size-[18px] text-accent-ink"
                    />
                    {t(`features.${key}`)}
                  </li>
                ))}
              </ul>
              <Link
                href="/#app"
                className={pillClasses({
                  variant: plan.best ? 'solid' : 'outline',
                  className: 'mt-auto',
                })}
              >
                {t('choose')}
              </Link>
            </li>
          ))}
        </ul>
        <Note>{sample ? t('sampleNote') : t('announcedNote')}</Note>
      </div>
    </section>
  );
}

/** "A class every few days": the week, Monday first. */
export async function TimetableSection() {
  const t = await getTranslations('site.home.schedule');
  const ts = await getTranslations('site.home.subjects');
  const format = await getFormatter();
  // 14 Dec 2026 was a Monday: short day names in the page's language.
  const weekday = (index: number) =>
    format.dateTime(new Date(Date.UTC(2026, 11, 14 + index)), {
      weekday: 'short',
      timeZone: 'UTC',
    });

  return (
    <section id="schedule" aria-labelledby="schedule-title" className={band}>
      <div className={wrap}>
        <SectionHead
          id="schedule-title"
          title={t('title')}
          lead={t('lead')}
          action={
            <Link href="/timetable" className={pillClasses({ variant: 'outline' })}>
              {t('full')}
            </Link>
          }
        />
        <ol className="grid grid-cols-7 gap-2.5 max-[900px]:grid-cols-4 max-[520px]:grid-cols-2">
          {SAMPLE_WEEK.map((id, index) =>
            id ? (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: the seven days of a week
                key={index}
                className="flex min-h-[150px] flex-col gap-1.5 rounded-[20px] px-3 py-4 text-white"
                style={{ background: subjectColour(id) }}
              >
                <span className="text-[13px] font-bold text-white/80">{weekday(index)}</span>
                <b className="font-display text-[15px] leading-[1.25] font-semibold">
                  {ts(`${id}.name`)}
                </b>
                <small className="mt-auto text-[13px] opacity-90">{t('time')}</small>
              </li>
            ) : (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: the seven days of a week
                key={index}
                className="flex min-h-[150px] flex-col gap-1.5 rounded-[20px] border border-dashed border-line px-3 py-4 text-muted"
              >
                <span className="text-[13px] font-bold">{weekday(index)}</span>
                <small className="mt-auto text-[13px] opacity-90">{t('noClass')}</small>
              </li>
            ),
          )}
        </ol>
        <Note>{t('note')}</Note>
      </div>
    </section>
  );
}

/** "About SUFFA" with four values. */
export async function AboutSection() {
  const t = await getTranslations('site.home.about');
  const values: {
    key: 'asatid' | 'anywhere' | 'women' | 'kitabs';
    colour: string;
    icon: IconName;
  }[] = [
    { key: 'asatid', colour: '#0859df', icon: 'star' },
    { key: 'anywhere', colour: '#157a58', icon: 'globe' },
    { key: 'women', colour: '#0e7490', icon: 'shield' },
    { key: 'kitabs', colour: '#6d4ae0', icon: 'book' },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className={`${band} pt-0`}>
      <div className={`${wrap} grid grid-cols-2 items-center gap-10 max-[900px]:grid-cols-1`}>
        <div>
          <h2 id="about-title" className={h2Class}>
            {t('title')}
          </h2>
          <p className="mt-4 text-lg leading-[1.7]">{t('body')}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3.5 max-[420px]:grid-cols-1">
          {values.map(({ key, colour, icon }) => (
            <li key={key} className="rounded-[22px] border border-line bg-paper p-5">
              <span
                className="mb-3 grid size-[42px] place-items-center rounded-[13px] text-white"
                style={{ background: colour }}
              >
                <Icon name={icon} />
              </span>
              <b className="block font-display font-semibold">{t(`${key}.title`)}</b>
              <span className="text-[14.5px] text-muted">{t(`${key}.body`)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "Questions": the six questions of the prototype, each opening its answer. */
export async function FaqSection() {
  const t = await getTranslations('site.home.faq');
  const items = ['free', 'fee', 'pay', 'women', 'abroad', 'doubt'] as const;

  return (
    <section id="faq" aria-labelledby="faq-title" className={`${band} pt-0`}>
      <div className="mx-auto max-w-[860px] px-[max(5vw,16px)]">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-4">
          <h2 id="faq-title" className={h2Class}>
            {t('title')}
          </h2>
          <Link href="/help" className={pillClasses({ variant: 'outline' })}>
            {t('help')}
          </Link>
        </div>
        {items.map((key) => (
          <details key={key} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-1 py-5 font-display text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
              {t(`${key}.q`)}
              <Icon
                name="plus"
                strokeWidth={2}
                className="text-brand-ink transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <p className="max-w-[70ch] px-1 pb-5 text-muted">{t(`${key}.a`)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** "Learn on the SUFFA app", with the store buttons. */
export async function AppBand() {
  const t = await getTranslations('site.home.app');
  return (
    <section id="app" aria-labelledby="app-title">
      <div className={wrap}>
        <div className="surface-dark relative isolate grid grid-cols-[minmax(0,1fr)_auto] items-center gap-7 overflow-hidden rounded-[32px] bg-[linear-gradient(150deg,#0d63ea,#062a66)] p-[clamp(28px,5vw,56px)] text-white max-[700px]:grid-cols-1">
          <StarField />
          <div>
            <h2 id="app-title" className={h2Class}>
              {t('title')}
            </h2>
            <p className="mt-2.5 text-[17px] text-[#c9dbff]">{t('body')}</p>
            <StoreButtons />
          </div>
          <Image
            src={appIcon}
            alt={t('iconAlt')}
            className="size-[120px] rounded-[30px] shadow-[0_20px_40px_-20px_#000] max-[700px]:hidden"
          />
        </div>
      </div>
    </section>
  );
}

function Note({ children }: { children: string }) {
  return (
    <p className="mt-5 flex items-center gap-2 text-sm text-muted">
      <Icon name="info" className="size-[18px]" />
      {children}
    </p>
  );
}
