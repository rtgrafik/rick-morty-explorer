/**
 * Modern Character Selection Panel
 *
 * Floating panel for managing selected characters with comparison actions.
 * Uses dashed container design for a consistent modern look.
 */

'use client';

import { useState } from 'react';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { Check, GitCompare, Maximize2, Minimize2, Trash2, Users, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { cn } from '@/lib/utils';

import { useSelectedCharacters, useUIStore } from '@/stores';

/**
 * Floating Character Selection Panel
 */
export function CharacterSelectionPanel() {
  const t = useTranslations('selectionPanel');
  const router = useRouter();
  const selected = useSelectedCharacters();
  const { clearSelection, comparisonPanelOpen, deselectCharacter, addToast, isSelectionMode } =
    useUIStore();
  const [isExpanded, setIsExpanded] = useState(true);

  const count = selected.length;

  // Only show if there are selections or if explicitly open
  if (count === 0 && !comparisonPanelOpen) return null;

  const handleCompare = () => {
    if (count < 2) {
      addToast({
        message: t('selectOneMore'),
        type: 'warning',
        duration: 3000,
      });
      return;
    }
    
    // Navigate to compare page with selected character IDs
    const ids = selected.map((char) => char.id).join(',');
    router.push(`/compare?ids=${ids}`);
  };

  const handleClear = () => {
    clearSelection();
    addToast({
      message: 'Selection cleared',
      type: 'info',
      duration: 2000,
    });
  };

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 sm:bottom-6">
      <div
        className={cn(
          'rounded-xl border-2 border-dashed border-gray-300 bg-card/95 backdrop-blur-md shadow-2xl shadow-foreground/10 transition-all duration-300 dark:border-gray-700/60 dark:bg-card/90',
          isExpanded ? 'p-4' : 'p-3'
        )}
      >
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-card dark:border-gray-700/50 dark:bg-card/60">
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div>
              <span className="font-semibold">{t('selected', { count })}</span>
              {count > 0 && count < 2 && (
                <Badge variant="secondary" className="ml-2 text-xs border-dashed border-gray-300 dark:border-gray-700/50 dark:bg-muted/60">
                  {t('selectOneMore')}
                </Badge>
              )}
              {count >= 2 && (
                <Badge className="ml-2 bg-emerald-500/15 text-emerald-600 border border-dashed border-emerald-500/30 text-xs dark:text-emerald-400">
                  {t('ready')}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Toggle Expand */}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => {
                setIsExpanded(!isExpanded);
              }}
            >
              {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>

            {/* Compare Button */}
            {isExpanded && count >= 2 && (
              <Button size="sm" onClick={handleCompare} className="h-8">
                <GitCompare className="mr-1.5 h-3.5 w-3.5" />
                {t('compare')}
              </Button>
            )}

            {/* Clear Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-8 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              {t('clear')}
            </Button>
          </div>
        </div>

        {/* Selected Characters */}
        {isExpanded && count > 0 && (
          <div className="flex flex-wrap gap-2">
            {selected.map((char) => (
              <div
                key={char.id}
                className="group flex items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-card p-1.5 pr-2 transition-colors hover:bg-muted/60 dark:border-gray-700/50 dark:bg-card/50 dark:hover:bg-muted/40"
              >
                <div className="relative h-8 w-8 overflow-hidden rounded-md border border-dashed border-gray-200 dark:border-gray-700/50">
                  <Image src={char.image} alt={char.name} fill className="object-cover" />
                </div>
                <span className="max-w-[100px] truncate text-xs font-medium sm:max-w-[140px]">
                  {char.name}
                </span>
                <button
                  onClick={() => {
                    deselectCharacter(char.id);
                  }}
                  className="rounded-md p-1 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                  aria-label={`Remove ${char.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {isExpanded && count === 0 && isSelectionMode && (
          <div className="rounded-lg border border-dashed border-gray-200 bg-card p-3 text-center text-sm text-muted-foreground dark:border-gray-700/50 dark:bg-card/50">
            {t('emptyState')}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Selection Mode Toggle Button
 */
export function SelectionModeToggle() {
  const t = useTranslations('header');
  const { isSelectionMode, setSelectionMode, selectedCharacters } = useUIStore();
  const count = selectedCharacters.size;

  return (
    <Button
      variant={isSelectionMode ? 'default' : 'outline'}
      size="sm"
      onClick={() => {
        setSelectionMode(!isSelectionMode);
      }}
      className={cn(
        'gap-2',
        !isSelectionMode && 'border-dashed border-gray-300 dark:border-gray-700/50'
      )}
    >
      {isSelectionMode ? (
        <>
          <Check className="h-4 w-4" />
          {t('done')} {count > 0 && `(${count})`}
        </>
      ) : (
        <>
          <Users className="h-4 w-4" />
          {t('compare')}
        </>
      )}
    </Button>
  );
}

/**
 * View Preference Toggles
 */
export function ViewPreferenceToggles() {
  const t = useTranslations('characterList');
  const { preferences, toggleCompactMode, setGridColumns } = useUIStore();

  return (
    <div className="flex items-center gap-2">
      {/* Grid Columns */}
      <div className="flex items-center rounded-lg border border-dashed border-gray-300 bg-card p-0.5 dark:border-gray-700/50 dark:bg-card/50">
        {[2, 3, 4].map((cols) => (
          <button
            key={cols}
            onClick={() => {
              setGridColumns(cols as 2 | 3 | 4);
            }}
            className={cn(
              'rounded-md px-2 py-1 text-xs font-medium transition-all',
              preferences.gridColumns === cols
                ? 'bg-muted text-foreground shadow-sm dark:bg-muted/70'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {cols}
          </button>
        ))}
      </div>

      {/* Compact Mode Toggle */}
      <Button
        variant={preferences.compactMode ? 'default' : 'outline'}
        size="sm"
        onClick={toggleCompactMode}
        className={cn(
          'text-xs',
          !preferences.compactMode && 'border-dashed border-gray-300 dark:border-gray-700/50'
        )}
      >
        {t('compact')}
      </Button>
    </div>
  );
}
