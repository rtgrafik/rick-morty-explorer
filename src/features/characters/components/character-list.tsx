/**
 * Modern Character List Component
 *
 * Responsive grid with view preferences, pagination, and smooth animations.
 * Uses dashed container design for a consistent modern look.
 */

'use client';

import { useTranslations } from 'next-intl';

import { LayoutGrid, SlidersHorizontal, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CompactPagination, Pagination } from '@/components/ui/pagination';

import { useCharacterFilters } from '@/features/characters/hooks/use-character-filters';
import type { Character } from '@/features/characters/types';

import { cn } from '@/lib/utils';

import { useUIStore } from '@/stores';

import { CharacterCard } from './character-card';
import { CharacterEmpty } from './character-empty';

interface CharacterListProps {
  characters: Character[];
  totalPages: number;
  currentPage: number;
  totalCount: number;
}

function getGridColumnsClass(columns: 2 | 3 | 4): string {
  switch (columns) {
    case 2:
      return 'grid-cols-1 sm:grid-cols-2';
    case 3:
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    case 4:
    default:
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
  }
}

export function CharacterList({
  characters,
  totalPages,
  currentPage,
  totalCount,
}: CharacterListProps) {
  const t = useTranslations();
  const { setPage, hasActiveFilters } = useCharacterFilters();
  const { preferences, isSelectionMode } = useUIStore();

  const handlePageChange = (page: number): void => {
    setPage(page);
  };

  if (characters.length === 0) {
    return <CharacterEmpty hasFilters={hasActiveFilters} />;
  }

  return (
    <div className="space-y-6">
      {/* Results Header - Dashed Container */}
      <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 dark:border-gray-700/60 dark:bg-card/40">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-card dark:border-gray-700/50 dark:bg-card/60">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">
                {t('characterList.charactersCount', { count: totalCount.toLocaleString() })}
              </p>
              <p className="text-xs text-muted-foreground">
                {t('characterList.pageInfo', { currentPage, totalPages })}
                {hasActiveFilters && ` • ${t('characterList.filtered')}`}
                {isSelectionMode && ` • ${t('characterList.selectionMode')}`}
              </p>
            </div>
          </div>

          {/* View Controls */}
          <div className="flex items-center gap-2">
            <ViewPreferenceToggles />
          </div>
        </div>
      </div>

      {/* Character Grid */}
      <div
        className={cn('grid gap-4', getGridColumnsClass(preferences.gridColumns))}
        role="list"
        aria-label={t('characterList.charactersCount', { count: totalCount })}
      >
        {characters.map((character, index) => (
          <div
            key={character.id}
            role="listitem"
            className="animate-slide-up h-full"
            style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
          >
            <CharacterCard character={character} priority={index < 4} />
          </div>
        ))}
      </div>

      {/* Pagination - Dashed Container */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center gap-4 pt-6">
          <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 dark:border-gray-700/60 dark:bg-card/40">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              maxVisible={5}
            />
          </div>

          <div className="sm:hidden">
            <CompactPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      )}

    </div>
  );
}

function ViewPreferenceToggles() {
  const t = useTranslations('characterList');
  const { preferences, setGridColumns } = useUIStore();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground hidden sm:inline">{t('view')}</span>

      {/* Grid Columns - Dashed Box */}
      <div className="flex items-center rounded-lg border border-dashed border-gray-300 bg-card p-0.5 dark:border-gray-700/50 dark:bg-card/50">
        {[2, 3, 4].map((cols) => (
          <button
            key={cols}
            onClick={() => {
              setGridColumns(cols as 2 | 3 | 4);
            }}
            className={cn(
              'rounded-md px-2.5 py-1.5 text-xs font-medium transition-all',
              preferences.gridColumns === cols
                ? 'bg-muted text-foreground shadow-sm dark:bg-muted/70'
                : 'text-muted-foreground hover:text-foreground'
            )}
            aria-label={`${cols} columns`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      <Button variant="outline" size="icon" className="h-8 w-8 border-dashed border-gray-300 dark:border-gray-700/50" asChild>
        <label className="cursor-pointer">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="sr-only">{t('settings')}</span>
        </label>
      </Button>
    </div>
  );
}
