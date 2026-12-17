import { pillClasses } from '@suffa/ui';
import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { StarField } from '@/components/site/pattern';
import { Link } from '@/i18n/navigation';
import { FREE_COURSES, SUBJECTS, subjectCover } from '@/lib/site/home-sample';
import { Icon, type IconName } from './icons';
import { band, h2Class, leadBase, Pill, SectionHead, wrap } from './parts';

/** "Two courses, free for life": Tahseen and Qasas as cover cards. */
export async function FreeCourses() {
  const t = await getTranslations('site.home.free');
  const ts = await getTranslations('site.home.subjects');
  // The second name is in the other script: Malayalam on the English page, and back.
  const altLang = (await getLocale()) === 'ml' ? 'en' : 'ml';

  return (
    <section id="free" aria-labelledby="free-title" className={band}>
      <div className={wrap}>
        <SectionHead
          id="free-title"
          pill={t('pill')}
          title={t('title')}
          lead={t('lead')}
          action={
            <Link href="/courses" className={pillClasses({ variant: 'outline' })}>
              {t('all')}
            </Link>
          }
        />
        <ul className="grid grid-cols-2 gap-5 max-[720px]:grid-cols-1">
          {FREE_COURSES.map(({ id, kind, count }) => (
            <li
              key={id}
              className="relative flex flex-col overflow-hidden rounded-[26px] border border-line bg-paper transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="relative aspect-[16/8] overflow-hidden">
                <Image
                  src={subjectCover(id)}
                  alt=""
                  fill
                  sizes="(min-width: 721px) 50vw, 100vw"
                  className="object-cover"
                />
                <span className="absolute start-3.5 top-3.5 rounded-full bg-accent px-3 py-[5px] text-[13px] font-bold text-on-accent">
                  {t('tag')}
                </span>
                <span className="absolute end-3.5 bottom-3.5 flex items-center gap-1.5 rounded-full bg-[#06285a]/80 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-[6px]">
                  <Icon name={kind === 'audio' ? 'audio' : 'play'} />
                  {kind === 'audio' ? t('audioBook') : t('video')}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1.5 px-[22px] pt-5 pb-6">
                <h3 className="font-display text-[22px] leading-[1.15] font-bold">
                  {/* The whole card opens the free classes; the title names the link. */}
                  <Link href="/free-classes" className="after:absolute after:inset-0">
                    {ts(`${id}.name`)}
                  </Link>
                </h3>
                <span lang={altLang} className="text-[15px] text-muted">
                  {ts(`${id}.alt`)}
                </span>
                <p className="text-muted">{t(`${id}About`)}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3.5">
                  <span className="text-sm text-muted">
                    {kind === 'audio' ? t('audioCount', { count }) : t('videoCount', { count })}
                  </span>
                  <span aria-hidden="true" className={pillClasses()}>
                    {t('start')}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "The full dars course": the dark card with the two tracks and the four subjects. */
export async function FullCourse() {
  const t = await getTranslations('site.home.course');
  const ts = await getTranslations('site.home.subjects');
  const tracks = [
    { title: t('mens'), note: t('mensDuration') },
    { title: t('womens'), note: t('womensDuration') },
  ];

  return (
    <section id="course" aria-labelledby="course-title" className={`${band} pt-0`}>
      <div className={wrap}>
        <div className="surface-dark relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#06285a,#0a43ae)] p-[clamp(24px,4vw,48px)] text-white">
          <StarField />
          <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-9 max-[900px]:grid-cols-1">
            <div>
              <Pill className="bg-accent/20 text-[#9af2d2]">{t('pill')}</Pill>
              <h2 id="course-title" className={`${h2Class} mt-3`}>
                {t('title')}
              </h2>
              <p className={`${leadBase} text-[#c9dbff]`}>{t('lead')}</p>
              <ul className="mt-[26px] grid gap-3">
                {tracks.map((track) => (
                  <li
                    key={track.title}
                    className="flex items-center gap-3.5 rounded-[20px] border border-white/15 bg-white/8 p-4"
                  >
                    <span className="grid size-[46px] shrink-0 place-items-center rounded-[14px] bg-white/15">
                      <Icon name="cap" />
                    </span>
                    <span>
                      <b className="block font-display text-[17px] font-semibold">{track.title}</b>
                      <small className="text-sm text-[#c9dbff]">{track.note}</small>
                    </span>
                    <span className="ms-auto rounded-full bg-accent/20 px-3 py-[5px] text-[13px] font-semibold whitespace-nowrap text-[#9af2d2] max-[520px]:hidden">
                      {t('batch')}
                    </span>
                  </li>
                ))}
              </ul>
              <ul className="mt-[22px] flex flex-wrap gap-2.5">
                {[t('allSubjects'), t('classes'), t('oneFee')].map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold"
                  >
                    <Icon name="check" strokeWidth={2} className="size-[18px] text-[#7ef0c8]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="grid grid-cols-2 gap-3.5">
              {SUBJECTS.map(({ id, cover }) => (
                <li
                  key={id}
                  className="overflow-hidden rounded-[22px] border border-white/15 bg-white/7"
                >
                  <Image
                    src={cover}
                    alt=""
                    sizes="(min-width: 901px) 25vw, 50vw"
                    className="aspect-[16/10] h-auto w-full object-cover"
                  />
                  <div className="px-3.5 pt-3 pb-3.5">
                    <b className="block font-display text-base font-semibold">{ts(`${id}.name`)}</b>
                    <small className="text-[13.5px] text-[#c9dbff]">{ts(`${id}.meta`)}</small>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** "Join in four steps". */
export async function JoinSteps() {
  const t = await getTranslations('site.home.steps');
  const steps: { key: 'watch' | 'signIn' | 'plan' | 'learn'; colour: string; icon: IconName }[] = [
    { key: 'watch', colour: '#0859df', icon: 'play' },
    { key: 'signIn', colour: '#157a58', icon: 'phone' },
    { key: 'plan', colour: '#0e7490', icon: 'card' },
    { key: 'learn', colour: '#6d4ae0', icon: 'cap' },
  ];

  return (
    <section id="how" aria-labelledby="how-title" className={`${band} pt-0`}>
      <div className={wrap}>
        <SectionHead id="how-title" title={t('title')} lead={t('lead')} />
        <ol className="grid grid-cols-4 gap-4 max-[960px]:grid-cols-2 max-[520px]:grid-cols-1">
          {steps.map(({ key, colour, icon }) => (
            <li
              key={key}
              className="relative rounded-3xl border border-line bg-paper p-6 not-last:after:absolute not-last:after:-end-3.5 not-last:after:top-[50px] not-last:after:h-0.5 not-last:after:w-3 not-last:after:bg-line max-[960px]:after:hidden"
            >
              <span
                className="mb-[18px] grid size-[52px] place-items-center rounded-2xl text-white"
                style={{ background: colour }}
              >
                <Icon name={icon} className="size-6" />
              </span>
              <h3 className="mb-1.5 font-display text-lg leading-[1.15] font-bold">
                {t(`${key}.title`)}
              </h3>
              <p className="text-[15px] text-muted">{t(`${key}.body`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
