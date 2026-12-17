import { buttonClasses } from '@suffa/ui';
import { UserPlus } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AddClassLink } from '@/components/admin/class-labels';
import { OpenDoubtsPanel, OverviewStats, RecentPaymentsPanel } from '@/components/admin/overview';
import { PageHeader } from '@/components/admin/page-header';
import { RecentClasses } from '@/components/admin/recent-classes';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'admin' });
  return { title: t('meta.pageTitle', { page: t('overview.title') }) };
}

export default async function AdminOverviewPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('admin.overview');

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={t('title')}
        description={t('description')}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/students/new" className={buttonClasses({ variant: 'secondary' })}>
              <UserPlus aria-hidden="true" className="size-[1.125rem]" />
              {t('addStudent')}
            </Link>
            <AddClassLink />
          </div>
        }
      />
      <OverviewStats />
      <div className="grid gap-6 lg:grid-cols-2">
        <OpenDoubtsPanel />
        <RecentPaymentsPanel />
      </div>
      <RecentClasses />
    </div>
  );
}
