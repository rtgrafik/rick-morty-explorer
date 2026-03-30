/**
 * Modern Empty State Component
 *
 * Beautiful empty state with illustrations and clear CTAs.
 * Uses dashed container design for a consistent modern look.
 */

'use client';

import { useTranslations } from 'next-intl';

import { FilterX, RefreshCw, Search, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { useCharacterFilters } from '@/features/characters/hooks/use-character-filters';

import { cn } from '@/lib/utils';

interface CharacterEmptyProps {
  hasFilters?: boolean;
  className?: string;
}

export function CharacterEmpty({ hasFilters = false, className }: CharacterEmptyProps) {
  const t = useTranslations('emptyStates');
  const { resetFilters } = useCharacterFilters();

  if (hasFilters) {
    return (
      <div className={cn('rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-8 dark:border-gray-700/60 dark:bg-card/40', className)}>
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          {/* Icon */}
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-card dark:border-gray-700/50 dark:bg-card/60">
            <FilterX className="h-10 w-10 text-muted-foreground" />
          </div>

          {/* Title */}
          <h3 className="mb-2 text-xl font-semibold">{t('noResults.title')}</h3>

          {/* Description */}
          <p className="mb-6 max-w-md text-muted-foreground">{t('noResults.description')}</p>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button onClick={resetFilters} variant="default">
              <RefreshCw className="mr-2 h-4 w-4" />
              {t('noResults.clearFilters')}
            </Button>
          </div>

          {/* Active Filters Hint - Dashed Box */}
          <div className="mt-6 rounded-lg border border-dashed border-gray-300 bg-card px-4 py-3 text-sm text-muted-foreground dark:border-gray-700/50 dark:bg-card/50">
            <p className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              {t('noResults.tip')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-8 dark:border-gray-700/60 dark:bg-card/40', className)}>
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        {/* Icon */}
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-card dark:border-gray-700/50 dark:bg-card/60">
          <Users className="h-10 w-10 text-muted-foreground" />
        </div>

        {/* Title */}
        <h3 className="mb-2 text-xl font-semibold">{t('noData.title')}</h3>

        {/* Description */}
        <p className="mb-6 max-w-md text-muted-foreground">{t('noData.description')}</p>

        {/* Actions */}
        <Button
          onClick={() => {
            window.location.reload();
          }}
          variant="outline"
          className="border-dashed"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {t('noData.refresh')}
        </Button>
      </div>
    </div>
  );
}

interface CharacterErrorProps {
  error: Error;
  onRetry?: () => void;
  className?: string;
}

export function CharacterErrorState({ error, onRetry, className }: CharacterErrorProps) {
  const t = useTranslations('errors.generic');

  return (
    <div className={cn('rounded-xl border-2 border-dashed border-rose-300 bg-rose-50 p-8 dark:border-rose-700 dark:bg-rose-950/30', className)}>
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        {/* Icon */}
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-rose-300 bg-card dark:border-rose-800/50 dark:bg-card/60">
          <RefreshCw className="h-10 w-10 text-rose-500" />
        </div>

        {/* Title */}
        <h3 className="mb-2 text-xl font-semibold text-rose-600 dark:text-rose-400">{t('title')}</h3>

        {/* Description */}
        <p className="mb-6 max-w-md text-muted-foreground">
          {error.message || t('description')}
        </p>

        {/* Actions */}
        {onRetry && (
          <Button onClick={onRetry} variant="default">
            <RefreshCw className="mr-2 h-4 w-4" />
            {t('tryAgain')}
          </Button>
        )}
      </div>
    </div>
  );
}
