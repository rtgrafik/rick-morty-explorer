/**
 * URL-driven filters using nuqs
 * Syncs filter state with URL query parameters
 * Uses shallow: false to trigger server re-fetch
 */

'use client';

import { parseAsInteger, parseAsStringEnum, useQueryStates } from 'nuqs';

// Valid enum values for type safety
const statusValues = ['all', 'alive', 'dead', 'unknown'] as const;
const genderValues = ['all', 'female', 'male', 'genderless', 'unknown'] as const;

/** Status filter options */
export type StatusValue = (typeof statusValues)[number];
/** Gender filter options */
export type GenderValue = (typeof genderValues)[number];

/** Filter state interface */
export interface FilterState {
  page: number;
  status: StatusValue;
  gender: GenderValue;
}

/** API-ready filter interface (converts 'all' to null) */
export interface ApiFilters {
  page: number;
  status: 'alive' | 'dead' | 'unknown' | null;
  gender: 'female' | 'male' | 'genderless' | 'unknown' | null;
}

/**
 * Hook for URL-synced character filters
 * Uses nuqs with shallow: false to trigger server navigation
 *
 * @example
 * ```tsx
 * const { filters, setStatus, setGender, setPage, resetFilters } = useCharacterFilters();
 *
 * // Set status filter (resets to page 1)
 * setStatus('alive');
 *
 * // Set page
 * setPage(2);
 *
 * // Reset all filters
 * resetFilters();
 * ```
 */
export function useCharacterFilters() {
  const [filters, setFilters] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      status: parseAsStringEnum<StatusValue>([...statusValues]).withDefault('all'),
      gender: parseAsStringEnum<GenderValue>([...genderValues]).withDefault('all'),
    },
    {
      shallow: false, // Trigger server navigation
      scroll: true, // Scroll to top on filter change
    }
  );

  /**
   * Set page number
   */
  const setPage = (page: number): void => {
    void setFilters({ page });
  };

  /**
   * Set status filter (resets to page 1)
   */
  const setStatus = (status: StatusValue): void => {
    void setFilters({ status, page: 1 });
  };

  /**
   * Set gender filter (resets to page 1)
   */
  const setGender = (gender: GenderValue): void => {
    void setFilters({ gender, page: 1 });
  };

  /**
   * Reset all filters to defaults
   */
  const resetFilters = (): void => {
    void setFilters({ page: 1, status: 'all', gender: 'all' });
  };

  /**
   * Convert 'all' values to null for API consumption
   */
  const getApiFilters = (): ApiFilters => ({
    page: filters.page,
    status: filters.status === 'all' ? null : filters.status,
    gender: filters.gender === 'all' ? null : filters.gender,
  });

  /** Check if any filters are active */
  const hasActiveFilters = filters.status !== 'all' || filters.gender !== 'all';

  return {
    filters: {
      page: filters.page,
      status: filters.status,
      gender: filters.gender,
    },
    apiFilters: getApiFilters(),
    setPage,
    setStatus,
    setGender,
    resetFilters,
    hasActiveFilters,
  };
}

export default useCharacterFilters;
