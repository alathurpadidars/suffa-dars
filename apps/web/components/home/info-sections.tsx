import { pillClasses } from '@suffa/ui';
import Image from 'next/image';
import { getFormatter, getTranslations } from 'next-intl/server';
import appIcon from '@/assets/brand/suffa-icon.png';
import { FeeCourseTabs } from '@/components/fees/fee-course-tabs';
import { CoursePlans, PlanGrid } from '@/components/fees/fees-page';
import { AboutValues } from '@/components/site/about-values';
import { FaqList } from '@/components/site/faq-list';
import { StarField } from '@/components/site/pattern';
import { SoonPill } from '@/components/site/site-nav';
import { Link } from '@/i18n/navigation';
import { samePlans, sortPlans } from '@/lib/plans';
import { distinctSubjects, splitCatalogue } from '@/lib/site/catalogue';
import { DESTINATIONS } from '@/lib/site/navigation';
import { subjectColour } from '@/lib/site/subjects';
import { type CatalogueAnswer, CatalogueNotice } from './catalogue-state';
import { Icon, type IconName, PlayIcon } from './icons';
import { band, gradientBlue, h2Class, leadClass, Pill, SectionHead, wrap } from './parts';
import { StoreButtons } from './store-buttons';

/**
 * "Chat with the ustad for each subject", with a sample chat. It says only what decision
 * log D-06 decides: one chat per subject, shared by the batch and track, and women's
 * chats private. Asking is not open yet, so the button says "Soon". The chat is a picture
 * with a sample reply; its subject tabs are the paid courses' subjects from the API. The
 * prototype's ustads and its list of chat features wait for the doubts feature.
 */
export async function DoubtsSection({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.doubts');
  // The prototype's subject tabs, one per subject of the paid courses in the API. Only the
  // subject: no ustad's name, photo or "online" dot, as none is confirmed. None when the
  // catalogue did not load or has no paid subjects.
  const subjects =
    catalogue.status === 'ok' ? distinctSubjects(splitCatalogue(catalogue.data).paid) : [];
  const features: { key: 'shared' | 'women'; icon: IconName }[] = [
    { key: 'shared', icon: 'chat' },
    { key: 'women', icon: 'shield' },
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
          {/* The Ask a doubt page is not built yet (DESTINATIONS.doubts in lib/site/navigation.ts). */}
          <SoonPill label={t('action')} className="mt-6" />
        </div>
        {/* A picture of the chat: the ustad's reply is a placeholder (CLAUDE.md rule 1). */}
        <figure
          aria-label={t('chatLabel')}
          className="flex flex-col gap-2.5 rounded-[28px] border border-line bg-paper p-[18px]"
        >
          {subjects.length > 0 ? (
            <ul
              aria-label={t('subjectChats')}
              className="mb-1.5 grid grid-cols-4 gap-2 max-[420px]:grid-cols-2"
            >
              {subjects.map((subject, index) => (
                <li
                  key={subject.id}
                  // The first chat is the one shown open, as in the prototype.
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5 text-center text-[12.5px] leading-tight font-semibold break-words ${
                    index === 0 ? 'border-brand bg-brand-soft' : 'border-line'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-[38px] place-items-center rounded-full text-white"
                    style={{ backgroundColor: subjectColour(subject.code) }}
                  >
                    <Icon name="user" />
                  </span>
                  {subject.title}
                </li>
              ))}
            </ul>
          ) : null}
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
 * The fee plans, from the catalogue API's `plans` (GET /v1/courses), as on the Fees page:
 * no price is typed here and the deprecated `feeMinor` is never read. When every paid
 * course sells the same plans (decision log D-04), they are shown once; otherwise there is
 * a switch per course. Nothing about payment methods, receipts, renewal or tax, and no
 * "Most chosen": none of them is decided (see components/fees/fees-page.tsx).
 */
export async function FeesSection({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.fees');

  return (
    <section id="fees" aria-labelledby="fees-title" className={`${band} bg-band`}>
      <div className={wrap}>
        <SectionHead
          id="fees-title"
          title={t('title')}
          lead={t('lead')}
          action={
            <Link href={DESTINATIONS.fees.href} className={pillClasses({ variant: 'outline' })}>
              {t('details')}
            </Link>
          }
        />
        <FeePlans catalogue={catalogue} />
      </div>
    </section>
  );
}

async function FeePlans({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.fees');
  const fees = await getTranslations('site.fees');
  const format = await getFormatter();
  if (catalogue.status !== 'ok') return <CatalogueNotice>{t('loadError')}</CatalogueNotice>;
  const { paid } = splitCatalogue(catalogue.data);
  const [first] = paid;
  if (!first) return <CatalogueNotice>{fees('empty')}</CatalogueNotice>;

  if (samePlans(paid)) {
    return (
      <div>
        {paid.length > 1 ? (
          <p className="mb-6 text-[17px] text-muted">
            {t('sameFor', {
              courses: format.list(
                paid.map((course) => course.title),
                { type: 'conjunction' },
              ),
            })}
          </p>
        ) : null}
        <PlanGrid plans={sortPlans(first.plans)} />
      </div>
    );
  }
  return (
    <FeeCourseTabs
      label={fees('chooseCourse')}
      tabs={paid.map((course) => ({
        id: course.code,
        title: course.title,
        panel: <CoursePlans course={course} />,
      }))}
    />
  );
}

/**
 * The timetable. The week of classes is not in any API yet (DESTINATIONS.timetable in
 * lib/site/navigation.ts), so the prototype's sample week, class times and time zones are
 * not shown: only that the timetable is coming. The header's Timetable link opens here.
 */
export async function TimetableSection() {
  const t = await getTranslations('site.home.schedule');

  return (
    <section id="schedule" aria-labelledby="schedule-title" className={band}>
      <div className={wrap}>
        <SectionHead
          id="schedule-title"
          title={t('title')}
          action={<SoonPill label={t('full')} />}
        />
        {/* In place of the prototype's week of classes, its "no class" day (`.day.off`) as
            one line. TODO(lead): the class days and times need the project lead's approval
            before the weekly timetable is shown here. */}
        <p className="flex items-center gap-3 rounded-[20px] border border-dashed border-line px-5 py-4 text-[15px] text-muted">
          <Icon name="calendar" className="size-5 shrink-0" />
          {t('lead')}
        </p>
      </div>
    </section>
  );
}

/** "About SUFFA" with four values. */
export async function AboutSection() {
  const t = await getTranslations('site.home.about');

  return (
    <section id="about" aria-labelledby="about-title" className={`${band} pt-0`}>
      <div className={`${wrap} grid grid-cols-2 items-center gap-10 max-[900px]:grid-cols-1`}>
        <div>
          <h2 id="about-title" className={h2Class}>
            {t('title')}
          </h2>
          <p className="mt-4 text-lg leading-[1.7]">{t('body')}</p>
        </div>
        <AboutValues />
      </div>
    </section>
  );
}

/** "Questions": the questions of the prototype (components/site/faq-list.tsx). */
export async function FaqSection() {
  const t = await getTranslations('site.home.faq');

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
        <FaqList />
      </div>
    </section>
  );
}

/**
 * "Learn on the SUFFA app", right under the hero as in the finalized prototype. The apps
 * are not released, so it says so, and the store badges are labels, not links.
 */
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
