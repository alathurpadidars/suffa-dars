import logo from '@suffa/ui/brand/logo.svg';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { type ReactNode, useId } from 'react';
import fiqh from '@/assets/covers/fiqh.jpg';
import qasas from '@/assets/covers/qasas.jpg';
import tahseen from '@/assets/covers/tahseen.jpg';
import { StarField } from '@/components/site/pattern';
import { Countdown } from './catalogue-parts';
import { HeroActions } from './hero-client';
import { Icon, type IconName } from './icons';

/** The wave at the foot of the blue hero, fading into the page colour. */
function HeroWave() {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 130"
      preserveAspectRatio="none"
      className="absolute inset-x-0 -bottom-px z-[1] h-[clamp(70px,9vw,130px)] w-full text-paper-alt rtl:-scale-x-100"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="var(--suffa-green)" />
          <stop offset="1" stopColor="var(--suffa-illustration-highlight)" />
        </linearGradient>
      </defs>
      <path
        d="M0 40C240 110 480 0 760 50S1200 110 1440 30V130H0Z"
        fill={`url(#${id})`}
        opacity=".35"
      />
      <path d="M0 76C260 130 520 30 800 76S1220 120 1440 64V130H0Z" fill="currentColor" />
    </svg>
  );
}

/** The home page's hero, as in the approved website prototype. */
export async function HomeHero() {
  const t = await getTranslations('site.home.hero');

  return (
    <section
      aria-labelledby="hero-title"
      className="surface-dark relative isolate -mt-[72px] overflow-hidden bg-[radial-gradient(60%_70%_at_85%_10%,var(--suffa-banner-glow),transparent_70%),linear-gradient(150deg,var(--suffa-banner-start),#0a43ae_50%,var(--suffa-banner-end))] pt-[120px] pb-[150px] text-white max-[960px]:pt-[110px] rtl:bg-[radial-gradient(60%_70%_at_15%_10%,var(--suffa-banner-glow),transparent_70%),linear-gradient(210deg,var(--suffa-banner-start),#0a43ae_50%,var(--suffa-banner-end))]"
    >
      <StarField className="absolute start-0 top-0 -z-10 h-[150px] w-[300px] opacity-90" />
      <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] items-center gap-12 px-[max(5vw,16px)] max-[960px]:grid-cols-1">
        <div>
          <p className="inline-flex items-center gap-2.5 rounded-full border border-white/18 bg-white/10 py-1.5 ps-1.5 pe-3.5 text-sm font-semibold max-[520px]:flex-wrap max-[520px]:rounded-[18px] max-[520px]:pe-3">
            <b className="rounded-full bg-accent px-2.5 py-[3px] text-[13px] whitespace-nowrap text-on-accent">
              {t('admissions')}
            </b>
            {t('batch')}
          </p>
          <h1
            id="hero-title"
            className="mt-[22px] mb-[18px] font-display text-[clamp(36px,5.4vw,64px)] leading-[1.05] font-bold tracking-[-0.01em] [text-wrap:wrap]"
          >
            {t('title')}
          </h1>
          <p className="max-w-[52ch] text-[clamp(17px,1.6vw,19px)] text-(color:--suffa-banner-description)">
            {t('sub')}
          </p>
          <HeroActions />
          <div className="mt-10 flex flex-wrap gap-7 border-t border-white/15 pt-7">
            <Countdown />
            <Fact value="4" label={t('subjects')} />
            <Fact value="2" label={t('freeCourses')} />
          </div>
        </div>
        <PhoneStage />
      </div>
      <HeroWave />
    </section>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <b className="font-display text-[30px] leading-none font-bold">{value}</b>
      <small className="mt-1.5 text-sm text-(color:--suffa-banner-caption)">{label}</small>
    </div>
  );
}

/** The SUFFA app on a tilted phone, with two notes floating beside it. A picture. */
async function PhoneStage() {
  const t = await getTranslations('site.home.phone');
  const ts = await getTranslations('site.home.subjects');
  const tabs: IconName[] = ['home', 'book', 'clock', 'chat', 'user'];

  return (
    <div
      role="img"
      aria-label={t('label')}
      className="relative grid min-h-[560px] place-items-center max-[960px]:min-h-[520px]"
    >
      <span className="absolute size-[420px] rounded-full bg-[radial-gradient(var(--suffa-accent-glow),transparent_65%)] blur-[10px]" />
      <span className="absolute size-[470px] rounded-full border border-white/13" />
      <span className="absolute size-[600px] rounded-full border border-white/13 opacity-60" />
      <FloatNote
        className="-end-1 top-[62px] max-[520px]:end-0 max-[520px]:top-5"
        icon={<Icon name="user" />}
        iconClass="bg-brand text-white"
        title={t('replied')}
        note={t('openChat')}
      />
      <FloatNote
        className="-start-1.5 bottom-[84px] [animation-delay:-3s] max-[520px]:start-0 max-[520px]:bottom-10"
        icon={<Icon name="check" strokeWidth={2} />}
        iconClass="bg-accent text-on-accent"
        title={t('done')}
        note={t('progress')}
      />
      <div className="relative h-[590px] w-[290px] -rotate-4 rounded-[44px] bg-(color:--suffa-phone-frame) p-[9px] shadow-[inset_0_0_0_1.5px_var(--suffa-phone-edge),0_50px_80px_-30px_var(--suffa-phone-shadow)] max-[520px]:-rotate-2 max-[520px]:scale-[0.92] rtl:rotate-4">
        <div className="relative h-full overflow-hidden rounded-[36px] bg-(color:--suffa-paper-alt-fixed) text-xs text-(color:--suffa-ink-fixed)">
          <span className="absolute top-[9px] left-1/2 z-[3] h-[26px] w-[92px] -translate-x-1/2 rounded-[14px] bg-black" />
          <div className="relative bg-[linear-gradient(150deg,var(--suffa-banner-start),var(--suffa-banner-end))] px-4 pt-11 pb-[46px] text-white">
            <div className="mb-3.5 flex items-center justify-between">
              <span className="rounded-lg bg-white px-1.5 py-[3px]">
                <Image src={logo} alt="" className="h-4 w-auto" />
              </span>
              <span className="grid size-7 place-items-center rounded-full bg-accent font-bold text-on-accent">
                A
              </span>
            </div>
            <small className="text-[10px] text-(color:--suffa-banner-caption)">{t('date')}</small>
            <p className="mt-[3px] mb-2.5 font-display text-lg leading-[1.2] font-semibold">
              {t.rich('greeting', {
                em: (chunks) => (
                  <em className="text-(color:--suffa-banner-highlight) not-italic">{chunks}</em>
                ),
              })}
            </p>
            <div className="h-1.5 overflow-hidden rounded bg-white/19">
              <span className="block h-full w-[18%] rounded bg-[linear-gradient(90deg,var(--suffa-green),var(--suffa-sky))]" />
            </div>
            <PhoneWave />
          </div>
          <div className="grid gap-[9px] px-3 py-2.5">
            <div className="flex items-center gap-2.5 rounded-2xl bg-navy p-2 text-white">
              <Image
                src={fiqh}
                alt=""
                sizes="74px"
                className="h-[50px] w-[74px] rounded-[10px] object-cover"
              />
              <div>
                <b className="block text-xs">{t('lesson')}</b>
                <span className="text-[10px] text-(color:--suffa-banner-caption)">{t('left')}</span>
                <br />
                <span className="mt-[5px] inline-block rounded-full bg-accent px-2 py-[3px] text-[9.5px] font-bold text-on-accent">
                  {t('continue')}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <MiniCard image={tahseen} title={ts('tahseen.name')} meta={t('tahseenMeta')} />
              <MiniCard image={qasas} title={ts('qasas.name')} meta={t('qasasMeta')} />
            </div>
            <PhoneCourseBar
              title={t('mens')}
              meta={t('mensMeta')}
              className="bg-[linear-gradient(135deg,var(--suffa-blue),var(--suffa-navy))]"
            />
            <PhoneCourseBar
              title={t('womens')}
              meta={t('womensMeta')}
              className="bg-[linear-gradient(135deg,var(--suffa-emerald),var(--suffa-deep-teal))]"
            />
          </div>
          <div className="absolute inset-x-2.5 bottom-2.5 flex h-11 items-center justify-around rounded-[18px] border border-(color:--suffa-line-fixed) bg-white/93 text-(color:--suffa-muted-fixed)">
            {tabs.map((name, index) =>
              index === 0 ? (
                <span key={name} className="rounded-xl bg-brand px-[9px] py-[5px] text-white">
                  <Icon name={name} className="size-[17px]" />
                </span>
              ) : (
                <Icon key={name} name={name} className="size-[17px]" />
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PhoneWave() {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 30"
      preserveAspectRatio="none"
      className="absolute -bottom-px left-0 h-[30px] w-full"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="var(--suffa-green)" />
          <stop offset="1" stopColor="var(--suffa-illustration-highlight)" />
        </linearGradient>
      </defs>
      <path d="M0 14C60 30 120 4 190 14S270 26 300 10V30H0Z" fill={`url(#${id})`} opacity=".45" />
      <path d="M0 22C70 34 130 10 200 20S270 30 300 18V30H0Z" fill="var(--suffa-paper-alt-fixed)" />
    </svg>
  );
}

function MiniCard(props: { image: typeof fiqh; title: string; meta: string }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-(color:--suffa-line-fixed) bg-white">
      <Image
        src={props.image}
        alt=""
        sizes="130px"
        className="aspect-[16/10] h-auto w-full object-cover"
      />
      <b className="block px-2 pt-[5px] text-[10.5px]">{props.title}</b>
      <span className="block px-2 pb-[7px] text-[9px] text-(color:--suffa-muted-fixed)">
        {props.meta}
      </span>
    </div>
  );
}

function PhoneCourseBar(props: { title: string; meta: string; className: string }) {
  return (
    <div
      className={`flex items-center gap-[9px] rounded-[14px] px-2.5 py-[9px] text-white ${props.className}`}
    >
      <span className="grid size-7 place-items-center rounded-[9px] bg-white/15">
        <Icon name="cap" className="size-4" />
      </span>
      <span>
        <b className="block text-[11.5px]">{props.title}</b>
        <span className="text-[9px] text-(color:--suffa-banner-description)">{props.meta}</span>
      </span>
    </div>
  );
}

function FloatNote(props: {
  className: string;
  icon: ReactNode;
  iconClass: string;
  title: string;
  note: string;
}) {
  return (
    <div
      className={`absolute z-[2] flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-[13px] text-(color:--suffa-ink-fixed) shadow-[0_24px_40px_-20px_var(--suffa-floating-shadow)] motion-safe:animate-[suffa-bob_6s_ease-in-out_infinite] ${props.className}`}
    >
      <span
        className={`grid size-[34px] shrink-0 place-items-center rounded-full ${props.iconClass}`}
      >
        {props.icon}
      </span>
      <span>
        <b className="block text-[13.5px]">{props.title}</b>
        <small className="text-xs text-(color:--suffa-muted-fixed)">{props.note}</small>
      </span>
    </div>
  );
}
