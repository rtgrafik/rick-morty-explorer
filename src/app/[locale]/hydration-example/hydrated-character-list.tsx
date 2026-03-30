/**
 * Hydrated Character List
 *
 * Client component that uses TanStack Query with hydrated initial data.
 * Uses dashed container design for a consistent modern look.
 */

'use client';

import { useTranslations } from 'next-intl';

import { Pagination } from '@/components/ui/pagination';

import { CharacterCard } from '@/features/characters/components/character-card';
import { CharacterEmpty } from '@/features/characters/components/character-empty';
import { useCharacterFilters } from '@/features/characters/hooks/use-character-filters';
import { useCharacters } from '@/features/characters/hooks/use-characters';
import type { CharacterFilters } from '@/features/characters/types';

interface HydratedCharacterListProps {
  filters: CharacterFilters;
}

/**
 * Client component using TanStack Query with hydration
 */
export function HydratedCharacterList({ filters }: HydratedCharacterListProps) {
  const t = useTranslations();
  const { setPage, hasActiveFilters } = useCharacterFilters();

  // useQuery gets initial data from hydration
  const { data, isLoading, isFetching } = useCharacters(filters);

  const handlePageChange = (page: number): void => {
    setPage(page);
  };

  if (isLoading || !data) {
    return <CharacterEmpty hasFilters={hasActiveFilters} />;
  }

  const { results: characters, info } = data;

  return (
    <div className="space-y-8">
      {isFetching && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          {t('hydration.updating')}
        </div>
      )}

      {/* Info Bar - Dashed Container */}
      <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 dark:border-gray-700/60 dark:bg-card/40">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t('hydration.showingCharacters', {
              count: characters.length,
              total: info.count,
            })}
            {hasActiveFilters && ` ${t('hydration.filtered')}`}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('hydration.pageOf', { current: filters.page, total: info.pages })}
          </p>
        </div>
      </div>

      {/* Character Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {characters.map((character, index) => (
          <div key={character.id} className="h-full">
            <CharacterCard character={character} priority={index < 4} />
          </div>
        ))}
      </div>

      {/* Pagination - Dashed Container */}
      {info.pages > 1 && (
        <div className="flex justify-center pt-4">
          <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 dark:border-gray-700/60 dark:bg-card/40">
            <Pagination
              currentPage={filters.page}
              totalPages={info.pages}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      )}

      {/* Debug Info - Dashed Container */}
      <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 text-xs font-mono text-muted-foreground dark:border-gray-700/60 dark:bg-card/40">
        <p>{t('hydration.dataSource', { source: isFetching ? t('hydration.updating') : 'TanStack Query Cache' })}</p>
        <p>{t('hydration.staleTime')}</p>
        <p>{t('hydration.initialData')}</p>
      </div>
    </div>
  );
}
