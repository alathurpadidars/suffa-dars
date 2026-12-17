import { buttonClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('common.notFound');
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6 py-16">
      <h1 className="font-display text-2xl font-semibold">{t('title')}</h1>
      <p className="text-muted">{t('body')}</p>
      <div>
        <Link href="/" className={buttonClasses({ variant: 'secondary' })}>
          {t('home')}
        </Link>
      </div>
    </main>
  );
}
