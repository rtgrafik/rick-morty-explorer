/**
 * Modern Error Components
 *
 * Beautiful error states with clear messaging and recovery actions.
 * Uses dashed container design for a consistent modern look.
 */

'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { AlertTriangle, Bug, Home, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { isApiClientError, isNetworkError, isNotFoundError } from '@/features/characters/types';

import { cn } from '@/lib/utils';

interface CharacterErrorProps {
  error: Error;
  reset?: () => void;
  className?: string;
}

export function CharacterError({ error, reset, className }: CharacterErrorProps) {
  const t = useTranslations('errors');
  const isNetwork = isNetworkError(error);
  const isNotFound = isNotFoundError(error);
  const isApiError = isApiClientError(error);

  let icon = <AlertTriangle className="h-10 w-10 text-rose-500" />;
  let title = t('generic.title');
  let description = t('generic.description');
  let actions = (
    <>
      {reset && (
        <Button onClick={reset} variant="default">
          <RefreshCw className="mr-2 h-4 w-4" />
          {t('generic.tryAgain')}
        </Button>
      )}
      <Button variant="outline" className="border-dashed" asChild>
        <Link href="/">
          <Home className="mr-2 h-4 w-4" />
          {t('generic.goHome')}
        </Link>
      </Button>
    </>
  );

  if (isNetwork) {
    icon = <Bug className="h-10 w-10 text-amber-500" />;
    title = t('network.title');
    description = t('network.description');
  } else if (isNotFound) {
    icon = <AlertTriangle className="h-10 w-10 text-amber-500" />;
    title = t('notFound.title');
    description = t('notFound.description');
    actions = (
      <Button variant="default" asChild>
        <Link href="/">
          <Home className="mr-2 h-4 w-4" />
          {t('notFound.viewAll')}
        </Link>
      </Button>
    );
  } else if (isApiError) {
    title = t('api.title');
    description = error.message;
  }

  return (
    <div className={cn('rounded-xl border-2 border-dashed border-rose-300 bg-rose-50 p-8 dark:border-rose-800/60 dark:bg-rose-950/20', className)}>
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        {/* Icon - Dashed Box */}
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-rose-300 bg-card dark:border-rose-800/50 dark:bg-card/60">
          {icon}
        </div>

        {/* Title */}
        <h3 className="mb-2 text-xl font-semibold text-rose-600 dark:text-rose-300">{title}</h3>

        {/* Description */}
        <p className="mb-6 max-w-md text-muted-foreground">{description}</p>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>

        {/* Error Details (Development Only) - Dashed Box */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-6 w-full max-w-lg">
            <details className="rounded-lg border border-dashed border-rose-200 bg-card p-4 text-left text-sm dark:border-rose-800/50 dark:bg-card/50">
              <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">
                {t('page.errorDetails')}
              </summary>
              <pre className="mt-3 overflow-auto rounded bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-950/50">
                {error.stack ?? error.message}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}

interface CharacterInlineErrorProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function CharacterInlineError({ message, onRetry, className }: CharacterInlineErrorProps) {
  const t = useTranslations('errors.inline');

  return (
    <div className={cn('rounded-xl border-2 border-dashed border-rose-300 bg-rose-50 p-4 dark:border-rose-800/60 dark:bg-rose-950/20', className)}>
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-rose-500" />
        <p className="flex-1 text-sm text-rose-600 dark:text-rose-300">{message}</p>
        {onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            {t('retry')}
          </Button>
        )}
      </div>
    </div>
  );
}
