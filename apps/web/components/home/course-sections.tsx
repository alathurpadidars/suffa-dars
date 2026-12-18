import { cn, pillClasses } from '@suffa/ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { SubjectCover } from '@/components/brand/subject-cover';
import { FreeCourseList } from '@/components/site/course-catalogue';
import { StarField } from '@/components/site/pattern';
import { Link } from '@/i18n/navigation';
import { cheapestPlan, formatMoney } from '@/lib/plans';
import { distinctSubjects, splitCatalogue } from '@/lib/site/catalogue';
import { type CatalogueAnswer, CatalogueNotice } from './catalogue-state';
import { Icon, type IconName } from './icons';
import { band, h2Class, leadBase, Pill, SectionHead, wrap } from './parts';

/** The free courses the catalogue API publishes, as the /courses page's cover cards. */
export async function FreeCourses({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.free');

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
        <FreeCourseCards catalogue={catalogue} />
      </div>
    </section>
  );
}

async function FreeCourseCards({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.free');
  if (catalogue.status !== 'ok') return <CatalogueNotice>{t('loadError')}</CatalogueNotice>;
  const { free } = splitCatalogue(catalogue.data);
  if (free.length === 0) return <CatalogueNotice>{t('empty')}</CatalogueNotice>;
  // The prototype's home cards say "Start free"; the course page still shows which lessons
  // are published, so the button does not promise a lesson that is not out yet.
  return <FreeCourseList courses={free} action={t('start')} />;
}

/**
 * "The full dars course": the dark card with the paid courses and their subjects, all from
 * the catalogue API. Nothing about live classes, the number of classes or a batch name:
 * none of them is in the API, and live classes are not part of the launch (D-05).
 */
export async function FullCourse({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.course');

  return (
    <section id="course" aria-labelledby="course-title" className={`${band} pt-0`}>
      <div className={wrap}>
        <div className="surface-dark relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#06285a,#0a43ae)] p-[clamp(24px,4vw,48px)] text-white">
          <StarField />
          <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-9 max-[900px]:grid-cols-1 min-[901px]:items-stretch">
            <div>
              <Pill className="bg-accent/20 text-[#9af2d2]">{t('pill')}</Pill>
              <h2 id="course-title" className={`${h2Class} mt-3`}>
                {t('title')}
              </h2>
              <p className={`${leadBase} text-[#c9dbff]`}>{t('lead')}</p>
              <CourseTracks catalogue={catalogue} />
            </div>
            <CourseSubjects catalogue={catalogue} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Each paid course, opening its page: its length, who can see it, and its lowest price. */
async function CourseTracks({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.course');
  const fee = await getTranslations('common.labels.fee');
  const locale = await getLocale();
  if (catalogue.status !== 'ok') {
    return (
      <CatalogueNotice tone="dark" className="mt-[26px]">
        {t('loadError')}
      </CatalogueNotice>
    );
  }
  const { paid } = splitCatalogue(catalogue.data);
  if (paid.length === 0) {
    return (
      <CatalogueNotice tone="dark" className="mt-[26px]">
        {t('empty')}
      </CatalogueNotice>
    );
  }

  return (
    <ul className="mt-[26px] grid gap-3">
      {paid.map((course) => {
        const note = [course.durationText, course.audience === 'women' ? t('privateNote') : null]
          .filter(Boolean)
          .join(' · ');
        const cheapest = cheapestPlan(course.plans);
        return (
          <li key={course.id}>
            <Link
              href={`/courses/${course.code}`}
              className="flex min-h-[80px] items-center gap-3.5 rounded-[20px] border border-white/15 bg-white/8 p-4 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="grid size-[46px] shrink-0 place-items-center rounded-[14px] bg-white/15">
                <Icon name="cap" />
              </span>
              <span>
                <b className="block font-display text-[17px] font-semibold">{course.title}</b>
                {note ? <small className="text-sm text-[#c9dbff]">{note}</small> : null}
              </span>
              {cheapest ? (
                <span className="ms-auto rounded-full bg-accent/20 px-3 py-[5px] text-[13px] font-semibold whitespace-nowrap text-[#9af2d2] max-[520px]:hidden">
                  {fee('from', {
                    amount: formatMoney(cheapest.priceMinor, cheapest.currency, locale),
                    months: cheapest.months,
                  })}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The subjects of the paid courses, each once, with its cover. */
async function CourseSubjects({ catalogue }: { catalogue: CatalogueAnswer }) {
  const t = await getTranslations('site.home.course');
  const programme = await getTranslations('site.programme');
  if (catalogue.status !== 'ok') return null;
  const { paid } = splitCatalogue(catalogue.data);
  const subjects = distinctSubjects(paid);
  if (subjects.length === 0) return null;
  // The course format ("Video class") of the first paid course that teaches the subject.
  const formatOf = (subjectId: string) =>
    paid.find((course) => course.subjects.some((subject) => subject.id === subjectId))?.format;

  // As many tiles as the API has subjects. Beside the course list (wide screens) the tiles
  // share its height, so a short list of subjects leaves no empty space under them; a lone
  // last tile spans its row. Two subjects sit one above the other there, each with its
  // cover beside its name, so the covers keep their shape. On phones the tiles are the
  // prototype's, two in a row with 16:10 covers.
  const two = subjects.length === 2;
  return (
    <ul
      aria-label={t('subjectsLabel')}
      className={cn(
        'grid gap-3.5 min-[901px]:auto-rows-fr',
        subjects.length === 1 && 'grid-cols-1',
        two && 'grid-cols-2 min-[901px]:grid-cols-1',
        subjects.length > 2 && 'grid-cols-2 [&>li:last-child:nth-child(odd)]:col-span-2',
      )}
    >
      {subjects.map((subject) => (
        <li
          key={subject.id}
          className={cn(
            'flex flex-col overflow-hidden rounded-[22px] border border-white/15 bg-white/7',
            two && 'min-[901px]:flex-row',
          )}
        >
          <SubjectCover
            code={subject.code}
            sizes="(min-width: 901px) 25vw, 50vw"
            className={cn(
              'aspect-[16/10] min-[901px]:aspect-auto',
              two
                ? 'min-[901px]:w-[58%] min-[901px]:shrink-0'
                : 'min-[901px]:min-h-[120px] min-[901px]:flex-1',
            )}
          />
          <div
            className={cn('px-3.5 pt-3 pb-3.5', two && 'min-[901px]:self-center min-[901px]:py-4')}
          >
            <b className="block font-display text-base font-semibold">{subject.title}</b>
            <small className="text-[13.5px] text-[#c9dbff]">
              {formatOf(subject.id) === 'audio'
                ? programme('formatAudio')
                : programme('formatVideo')}
            </small>
          </div>
        </li>
      ))}
    </ul>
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
