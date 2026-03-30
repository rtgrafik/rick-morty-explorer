/**
 * Not found page
 * Uses dashed container design for a consistent modern look.
 */

import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

export default async function NotFoundPage() {
  const t = await getTranslations('notFound');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-md w-full rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-8 text-center dark:border-gray-700/60 dark:bg-card/40">
        <h1 className="mb-4 text-6xl font-bold text-gray-400 dark:text-gray-600">404</h1>
        <h2 className="mb-4 text-2xl font-semibold">{t('title')}</h2>
        <p className="mb-8 text-muted-foreground">{t('description')}</p>
        <Button asChild>
          <Link href="/">{t('goHome')}</Link>
        </Button>
      </div>
    </div>
  );
}
