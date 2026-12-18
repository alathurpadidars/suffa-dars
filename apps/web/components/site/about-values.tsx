import { useTranslations } from 'next-intl';
import { Icon, type IconName } from '@/components/home/icons';

// The four "About SUFFA" values of the approved prototype (`valsHTML()` in
// design/prototypes/website/src/app.js), shown on the home page and the About page.

const values: readonly {
  key: 'asatid' | 'anywhere' | 'women' | 'kitabs';
  colour: string;
  icon: IconName;
}[] = [
  { key: 'asatid', colour: 'var(--suffa-blue)', icon: 'star' },
  // Use the darker green for sufficient contrast with white.
  { key: 'anywhere', colour: 'var(--suffa-green-ink-fixed)', icon: 'globe' },
  { key: 'women', colour: 'var(--suffa-teal)', icon: 'shield' },
  { key: 'kitabs', colour: 'var(--suffa-violet)', icon: 'book' },
];

export function AboutValues() {
  const t = useTranslations('site.home.about');
  return (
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
  );
}
