/**
 * Modern Skeleton Loading Components
 *
 * Beautiful shimmer loading effects for cards and lists.
 * Uses dashed container design for a consistent modern look.
 */
import React from 'react';

import { Skeleton } from '@/components/ui/skeleton';

import { cn } from '@/lib/utils';

interface CharacterCardSkeletonProps {
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
}

export function CharacterCardSkeleton({ className, style }: CharacterCardSkeletonProps) {
  return (
    <div 
      className={cn(
        'overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 dark:border-gray-700/60 dark:bg-card/40',
        className
      )}
      style={style}
    >
      {/* Image Skeleton with Shimmer */}
      <div className="relative aspect-square m-3 rounded-lg border border-dashed border-gray-200 dark:border-gray-700/50 overflow-hidden">
        <Skeleton className="absolute inset-0" />
        <div className="absolute inset-0 animate-shimmer" />

        {/* Status Badge Skeleton */}
        <div className="absolute left-3 top-3">
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>

        {/* Episode Count Badge Skeleton */}
        <div className="absolute right-3 top-3">
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="p-4 pt-0 space-y-3">
        <Skeleton className="h-5 w-3/4 rounded-lg" />
        <div className="rounded-lg border border-dashed border-gray-200 bg-card p-2 dark:border-gray-700/50 dark:bg-card/50">
          <Skeleton className="h-4 w-1/2 rounded-md" />
        </div>
        <div className="space-y-2">
          <div className="rounded-lg border border-dashed border-gray-200 bg-card p-2 dark:border-gray-700/50 dark:bg-card/50">
            <Skeleton className="h-3 w-full rounded-md" />
          </div>
          <div className="rounded-lg border border-dashed border-gray-200 bg-card p-2 dark:border-gray-700/50 dark:bg-card/50">
            <Skeleton className="h-3 w-4/5 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-6 w-16 mt-2 rounded-full" />
      </div>
    </div>
  );
}

interface CharacterListSkeletonProps {
  count?: number;
  showHeader?: boolean;
  className?: string;
}

export function CharacterListSkeleton({
  count = 8,
  showHeader = true,
  className,
}: CharacterListSkeletonProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Header Skeleton - Dashed Container */}
      {showHeader && (
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 dark:border-gray-700/60 dark:bg-card/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-3 w-24 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-9 w-24 rounded-lg" />
          </div>
        </div>
      )}

      {/* Grid Skeleton */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }).map((_, index) => (
          <CharacterCardSkeleton
            key={index}
            className="animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          />
        ))}
      </div>

      {/* Pagination Skeleton - Dashed Container */}
      <div className="flex justify-center pt-6">
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 dark:border-gray-700/60 dark:bg-card/40">
          <Skeleton className="h-10 w-80 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

interface CompareSkeletonProps {
  count: number;
}

export function CompareSkeleton({ count }: CompareSkeletonProps) {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 dark:border-gray-700/60 dark:bg-card/40"
        >
          {/* Image Skeleton */}
          <div className="relative aspect-square">
            <Skeleton className="absolute inset-0" />
            {/* Status Badge */}
            <div className="absolute left-2 top-2">
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          </div>
          
          {/* Content Skeleton */}
          <div className="p-3 space-y-2">
            <Skeleton className="h-5 w-3/4 rounded-lg" />
            
            {/* Info Items */}
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-lg border border-dashed border-gray-200 bg-card/50 p-2 dark:border-gray-700/50 dark:bg-card/50"
              >
                <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-sm" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-2 w-12 rounded-sm" />
                  <Skeleton className="h-3 w-20 rounded-sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface FilterBarSkeletonProps {
  className?: string | undefined;
}

export function FilterBarSkeleton({ className }: FilterBarSkeletonProps) {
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

export function CharacterDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Image Skeleton - Dashed Container */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-4 dark:border-gray-700/60 dark:bg-card/40">
            <Skeleton className="aspect-square w-full rounded-lg" />
          </div>
        </div>

        {/* Content Skeleton - Dashed Container */}
        <div className="lg:col-span-2 rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-6 dark:border-gray-700/60 dark:bg-card/40">
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-8 w-3/4 rounded-lg" />
              <Skeleton className="h-5 w-1/2 rounded-lg" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div 
                  key={index} 
                  className="rounded-lg border border-dashed border-gray-200 bg-card p-4 dark:border-gray-700/50 dark:bg-card/50"
                >
                  <Skeleton className="h-24 rounded-md" />
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-dashed border-gray-200 bg-card p-4 dark:border-gray-700/50 dark:bg-card/50">
              <Skeleton className="h-32 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
