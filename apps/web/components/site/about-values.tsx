import { useTranslations } from 'next-intl';
import { Icon, type IconName } from '@/components/home/icons';

// The four "About SUFFA" values of the approved prototype (`valsHTML()` in
// design/prototypes/website/src/app.js), shown on the home page and the About page.

const values: readonly {
  key: 'asatid' | 'anywhere' | 'women' | 'kitabs';
  colour: string;
  icon: IconName;
}[] = [
  { key: 'asatid', colour: '#0859df', icon: 'star' },
  // #157a58 rather than the prototype's #178a63, so white on it passes 4.5 : 1.
  { key: 'anywhere', colour: '#157a58', icon: 'globe' },
  { key: 'women', colour: '#0e7490', icon: 'shield' },
  { key: 'kitabs', colour: '#6d4ae0', icon: 'book' },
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
