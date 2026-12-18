import { cn } from '@suffa/ui';
import icon from '@suffa/ui/brand/logo.svg';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

/**
 * The SUFFA logo as in the V12 app design (docs/11-ui-ux.md section 2): the leaf icon,
 * then SUFFA over ONLINE DARS. The words are text, so they stay sharp at any size and
 * read in the page's font; white on dark surfaces.
 */
export function Wordmark(props: {
  area?: string;
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}) {
  const t = useTranslations('common.brand');
  const dark = props.tone === 'dark';
  const large = props.size === 'lg';
  const small = props.size === 'sm';
  const iconSize = large ? 44 : small ? 28 : 36;
  return (
    <span className="flex flex-col gap-1.5">
      <span className="flex items-center gap-2.5">
        <Image
          src={icon}
          alt=""
          width={iconSize}
          height={iconSize}
          className={cn('shrink-0 rounded-[10px]', large && 'rounded-xl', small && 'rounded-lg')}
        />
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-sans font-black tracking-[-0.035em]',
              large ? 'text-[1.75rem]' : small ? 'text-[1.0625rem]' : 'text-[1.375rem]',
              dark ? 'text-white' : 'text-ink',
            )}
          >
            {t('suffa')}
          </span>
          <span
            className={cn(
              'mt-1 ps-[0.1em] font-sans font-semibold tracking-[0.3em] uppercase',
              large ? 'text-[0.6875rem]' : small ? 'text-[0.4375rem]' : 'text-[0.5625rem]',
              dark ? 'text-on-dark-muted' : 'text-logo',
            )}
          >
            {t('onlineDars')}
          </span>
        </span>
      </span>
      {props.area ? (
        <span
          className={cn(
            'self-start rounded-full px-2 py-0.5 text-xs font-semibold',
            dark ? 'bg-white/10 text-on-dark' : 'bg-brand-tint text-brand',
          )}
        >
          {props.area}
        </span>
      ) : null}
    </span>
  );
}
