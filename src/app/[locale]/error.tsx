/**
 * Error page for the main route
 * Catches errors that bubble up from the page.
 * Uses dashed container design for a consistent modern look.
 */

'use client';

import { useEffect } from 'react';

import { useTranslations } from 'next-intl';

import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const t = useTranslations('errors.page');

  useEffect(() => {
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Page error:', error);
    }

    // In production, you would send to error monitoring service
    // Example: Sentry.captureException(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-md w-full rounded-xl border-2 border-dashed border-rose-300 bg-rose-50 p-8 text-center dark:border-rose-700 dark:bg-rose-950/30">
        {/* Error Icon */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-rose-300 bg-card dark:border-rose-800/50 dark:bg-card/60">
            <AlertTriangle className="h-10 w-10 text-rose-500" />
          </div>
        </div>

        {/* Title */}
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-rose-600 dark:text-rose-400">{t('title')}</h1>

        {/* Error Message */}
        <p className="mb-2 text-lg text-muted-foreground">{t('description')}</p>

        {process.env.NODE_ENV === 'development' && (
          <div className="mb-8 rounded-lg border border-dashed border-rose-200 bg-card p-3 text-left dark:border-rose-800/50 dark:bg-card/50">
            <p className="text-sm font-mono text-rose-600">
              {error.message}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button onClick={reset} size="lg">
            <RefreshCw className="mr-2 h-4 w-4" />
            {t('tryAgain')}
          </Button>

          <Button variant="outline" size="lg" className="border-dashed" onClick={() => (window.location.href = '/')}>            <Home className="mr-2 h-4 w-4" />
            {t('goHome')}
          </Button>
        </div>

        {/* Error Digest (for debugging) */}
        {error.digest && (
          <p className="mt-8 text-xs text-muted-foreground">Error ID: {error.digest}</p>
        )}
      </div>
    </div>
  );
}
