/**
 * Modern Filter Bar Component
 *
 * Sleek filter section with status/gender filters, active filter badges,
 * and clear all functionality. Uses dashed container design.
 */

'use client';

import { useCallback, useMemo } from 'react';

import { useTranslations } from 'next-intl';

import { CircleDot, Filter, RotateCcw, UserCheck, Users, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

import { useCharacterFilters } from '@/features/characters/hooks/use-character-filters';

import { cn } from '@/lib/utils';

interface FilterBarProps {
  className?: string;
  isLoading?: boolean;
}

export function FilterBar({ className, isLoading }: FilterBarProps) {
  const t = useTranslations();
  const { filters, setStatus, setGender, resetFilters, hasActiveFilters } = useCharacterFilters();
  const { status, gender } = filters;

  // Status options with icons and colors
  const STATUS_OPTIONS = useMemo(
    () => [
      {
        value: 'all',
        label: t('filters.allStatus'),
        icon: Users,
        color: 'bg-muted-foreground',
      },
      {
        value: 'alive',
        label: t('filters.statusOptions.alive'),
        icon: UserCheck,
        color: 'bg-emerald-500',
      },
      {
        value: 'dead',
        label: t('filters.statusOptions.dead'),
        icon: CircleDot,
        color: 'bg-rose-500',
      },
      {
        value: 'unknown',
        label: t('filters.statusOptions.unknown'),
        icon: CircleDot,
        color: 'bg-slate-400',
      },
    ],
    [t]
  );

  // Gender options
  const GENDER_OPTIONS = useMemo(
    () => [
      { value: 'all', label: t('filters.allGenders') },
      { value: 'female', label: t('filters.genderOptions.female') },
      { value: 'male', label: t('filters.genderOptions.male') },
      { value: 'genderless', label: t('filters.genderOptions.genderless') },
      { value: 'unknown', label: t('filters.genderOptions.unknown') },
    ],
    [t]
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      setStatus(value as typeof status);
    },
    [setStatus]
  );

  const handleGenderChange = useCallback(
    (value: string) => {
      setGender(value as typeof gender);
    },
    [setGender]
  );

  if (isLoading) {
    return <FilterBarSkeleton className={className ?? ''} />;
  }

  const currentStatus = STATUS_OPTIONS.find((s) => s.value === status);
  const currentGender = GENDER_OPTIONS.find((g) => g.value === gender);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main Filter Section - Dashed Container */}
      <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-5 dark:border-gray-700/60 dark:bg-card/40">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Filter Controls */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Status Filter - Inner Dashed Box */}
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-gray-200 bg-card px-3 py-2 dark:border-gray-700/50 dark:bg-card/50">
              <span className="text-sm font-medium text-muted-foreground">
                {t('filters.status')}
              </span>
              <Select value={status} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-[140px] h-8 border-0 bg-transparent focus:ring-0 focus:ring-offset-0">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      {currentStatus && currentStatus.value !== 'all' && (
                        <span className={cn('h-2 w-2 rounded-full', currentStatus.color)} />
                      )}
                      <span className="truncate">{currentStatus?.label}</span>
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <span className={cn('h-2 w-2 rounded-full', option.color)} />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Gender Filter - Inner Dashed Box */}
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-gray-200 bg-card px-3 py-2 dark:border-gray-700/50 dark:bg-card/50">
              <span className="text-sm font-medium text-muted-foreground">
                {t('filters.gender')}
              </span>
              <Select value={gender} onValueChange={handleGenderChange}>
                <SelectTrigger className="w-[140px] h-8 border-0 bg-transparent focus:ring-0 focus:ring-offset-0">
                  <SelectValue placeholder={t('filters.allGenders')} />
                </SelectTrigger>
                <SelectContent>
                  {GENDER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Clear Button */}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-9 px-3 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                {t('filters.reset')}
              </Button>
            )}
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{t('filters.activeFilters')}</span>
              <div className="flex flex-wrap gap-1.5">
                {status !== 'all' && (
                  <ActiveFilterBadge
                    label={currentStatus?.label ?? ''}
                    color={currentStatus?.color ?? undefined}
                    onRemove={() => {
                      setStatus('all');
                    }}
                  />
                )}
                {gender !== 'all' && (
                  <ActiveFilterBadge
                    label={currentGender?.label ?? ''}
                    onRemove={() => {
                      setGender('all');
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ActiveFilterBadgeProps {
  label: string;
  color?: string | undefined;
  onRemove: () => void;
}

function ActiveFilterBadge({ label, color, onRemove }: ActiveFilterBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className="group flex items-center gap-1.5 px-2 py-0.5 font-normal animate-fade-in border border-dashed border-gray-300 dark:border-gray-700/50 dark:bg-muted/60"
    >
      {color && <span className={cn('h-1.5 w-1.5 rounded-full', color)} />}
      {label}
      <button
        onClick={onRemove}
        className="ml-0.5 rounded-sm opacity-60 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label={`Remove ${label} filter`}
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}

function FilterBarSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-5 dark:border-gray-700/60 dark:bg-card/40', className)}>
      <div className="flex flex-wrap items-center gap-4">
        <Skeleton className="h-10 w-[200px] rounded-lg" />
        <Skeleton className="h-10 w-[140px] rounded-lg" />
        <Skeleton className="h-10 w-[140px] rounded-lg" />
      </div>
    </div>
  );
}
