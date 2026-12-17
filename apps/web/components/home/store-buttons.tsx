import { getTranslations } from 'next-intl/server';

/**
 * Google Play and the App Store, drawn as the store badges of the prototype. The apps
 * are not released: the Android app is due at launch, the iPhone app later (ADR 0009,
 * docs/14-mobile-app.md). So each badge says "Coming soon" or "Coming later", and is
 * text, not a link or a button. TODO(lead): link the Google Play badge when the app is
 * published.
 */
export async function StoreButtons() {
  const t = await getTranslations('site.home.app');
  const badge =
    'flex min-h-[54px] items-center gap-2.5 rounded-[14px] border border-white/20 bg-black px-[18px] text-start text-white';
  return (
    <ul className="mt-6 flex flex-wrap gap-3">
      <li className={badge}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0">
          <path
            d="M4 3.5 14 12 4 20.5zM14 12l3-2.5 3.5 2a.6.6 0 0 1 0 1L17 14.5zM4 3.5l13 6-3 2.5M4 20.5l13-6-3-2.5"
            fill="currentColor"
          />
        </svg>
        <span>
          <small className="block text-[11px] leading-[1.1] opacity-80">{t('playSmall')}</small>{' '}
          <b className="block text-base leading-[1.2]">{t('play')}</b>
        </span>
      </li>
      <li className={badge}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0">
          <path
            d="M16.5 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8s-1.8-.8-3-.8C7 7.2 5.5 8.1 4.7 9.6c-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.4 2.9 2.4 1.2-.1 1.6-.8 3-.8s1.8.8 3 .8c1.3 0 2.1-1.2 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7 0 0-2.4-.9-2.4-4zM14.3 5.6c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3z"
            fill="currentColor"
          />
        </svg>
        <span>
          <small className="block text-[11px] leading-[1.1] opacity-80">{t('storeSmall')}</small>{' '}
          <b className="block text-base leading-[1.2]">{t('store')}</b>
        </span>
      </li>
    </ul>
  );
}
