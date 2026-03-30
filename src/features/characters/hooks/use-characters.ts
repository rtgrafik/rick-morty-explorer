/**
 * TanStack Query hooks for character data fetching
 *
 * Architecture:
 * - Server fetches initial data (SSR)
 * - TanStack Query hydrates with initial data
 * - Client manages background updates and caching
 * - No useEffect-based data fetching
 *
 * @example
 * ```tsx
 * // In a Client Component
 * const { data, isLoading, error } = useCharacters(filters);
 *
 * // Data comes from:
 * // 1. SSR initial data (hydrated)
 * // 2. Cache (if available)
 * // 3. Fresh fetch (if stale)
 * ```
 */

'use client';

import {
  skipToken,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
  useSuspenseQuery,
} from '@tanstack/react-query';

import {
  fetchCharacterById,
  fetchCharacterByIdSafe,
  fetchCharacters,
  fetchCharactersSafe,
} from '@/features/characters/api';
import { characterKeys } from '@/features/characters/keys';
import type {
  ApiError,
  Character,
  CharacterFilters,
  CharactersResponse,
} from '@/features/characters/types';

export { characterKeys } from '@/features/characters/keys';

// ============================================
// Typed Query Options
// ============================================

/**
 * Type-safe query options for characters list
 */
type CharactersQueryOptions = Omit<
  UseQueryOptions<CharactersResponse, ApiError, CharactersResponse>,
  'queryKey' | 'queryFn'
>;

/**
 * Type-safe query options for single character
 */
type CharacterQueryOptions = Omit<
  UseQueryOptions<Character, ApiError, Character>,
  'queryKey' | 'queryFn'
>;

// ============================================
// Main Query Hooks
// ============================================

/**
 * Hook for fetching paginated characters with filters
 *
 * Features:
 * - Typed responses and errors
 * - Automatic caching and background updates
 * - Placeholder data for smooth transitions
 * - Retry logic with error classification
 *
 * @example
 * ```tsx
 * // Basic usage
 * const { data, isLoading, error } = useCharacters({
 *   page: 1,
 *   status: 'alive',
 *   gender: 'female'
 * });
 *
 * // With custom options
 * const { data } = useCharacters(filters, {
 *   enabled: isEnabled,
 *   staleTime: 5 * 60 * 1000, // 5 minutes
 * });
 * ```
 */
export function useCharacters(filters: CharacterFilters, options?: CharactersQueryOptions) {
  return useQuery<CharactersResponse, ApiError>({
    queryKey: characterKeys.list(filters),
    queryFn: () => fetchCharacters(filters),

    // Default stale time: 1 minute
    staleTime: 60 * 1000,

    // Keep previous data while fetching new data (for pagination)
    placeholderData: (previousData) => previousData,

    // Retry logic
    retry: (failureCount, error) => {
      // Don't retry on client errors (4xx)
      if (error.statusCode >= 400 && error.statusCode < 500) {
        return false;
      }
      return failureCount < 2;
    },

    // Merge with custom options
    ...options,
  });
}

/**
 * Suspense-enabled hook for characters
 * Must be used within a Suspense boundary
 *
 * @example
 * ```tsx
 * <Suspense fallback={<Skeleton />}>
 *   <CharacterList />
 * </Suspense>
 *
 * function CharacterList() {
 *   const { data } = useCharactersSuspense(filters);
 *   return <div>{data.results.map(...)}</div>;
 * }
 * ```
 */
export function useCharactersSuspense(
  filters: CharacterFilters,
  options?: Omit<CharactersQueryOptions, 'suspense'>
) {
  return useSuspenseQuery<CharactersResponse, ApiError>({
    queryKey: characterKeys.list(filters),
    queryFn: () => fetchCharacters(filters),
    staleTime: 60 * 1000,
    ...options,
  });
}

/**
 * Hook for fetching a single character by ID
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useCharacter(1);
 * ```
 */
export function useCharacter(id: number, options?: CharacterQueryOptions) {
  return useQuery<Character, ApiError>({
    queryKey: characterKeys.detail(id),
    queryFn: id > 0 ? () => fetchCharacterById(id) : skipToken,

    // Longer stale time for individual characters (they don't change often)
    staleTime: 5 * 60 * 1000, // 5 minutes

    // Only fetch if ID is valid
    enabled: id > 0,

    // Retry logic
    retry: (failureCount, error) => {
      if (error.statusCode === 404) return false;
      return failureCount < 2;
    },

    ...options,
  });
}

/**
 * Suspense-enabled hook for single character
 */
export function useCharacterSuspense(
  id: number,
  options?: Omit<CharacterQueryOptions, 'suspense'>
) {
  return useSuspenseQuery<Character, ApiError>({
    queryKey: characterKeys.detail(id),
    queryFn: () => fetchCharacterById(id),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

// ============================================
// Safe Query Hooks (errors don't throw)
// ============================================

/**
 * Hook for fetching characters safely
 * Returns null on error instead of throwing
 */
export function useCharactersSafe(filters: CharacterFilters) {
  return useQuery<CharactersResponse | null, ApiError>({
    queryKey: [...characterKeys.list(filters), 'safe'],
    queryFn: async () => {
      const result = await fetchCharactersSafe(filters);
      return result.success ? result.data : null;
    },
    staleTime: 60 * 1000,
    placeholderData: (previousData) => previousData,
  });
}

/**
 * Hook for fetching a single character safely
 */
export function useCharacterSafe(id: number) {
  return useQuery<Character | null, ApiError>({
    queryKey: [...characterKeys.detail(id), 'safe'],
    queryFn: async () => {
      if (id <= 0) return null;
      const result = await fetchCharacterByIdSafe(id);
      return result.success ? result.data : null;
    },
    staleTime: 5 * 60 * 1000,
    enabled: id > 0,
  });
}

// ============================================
// Prefetch Hooks
// ============================================

/**
 * Hook for prefetching characters (useful for SSR or optimistic updates)
 *
 * @example
 * ```tsx
 * const { prefetchCharacters } = usePrefetchCharacters();
 *
 * // On hover
 * <div onMouseEnter={() => prefetchCharacters({ page: 2 })}>
 *   Next Page
 * </div>
 * ```
 */
export function usePrefetchCharacters() {
  const queryClient = useQueryClient();

  return {
    /**
     * Prefetch characters list
     */
    prefetchCharacters: (filters: CharacterFilters) => {
      return queryClient.prefetchQuery({
        queryKey: characterKeys.list(filters),
        queryFn: () => fetchCharacters(filters),
        staleTime: 60 * 1000,
      });
    },

    /**
     * Prefetch single character
     */
    prefetchCharacter: (id: number) => {
      return queryClient.prefetchQuery({
        queryKey: characterKeys.detail(id),
        queryFn: () => fetchCharacterById(id),
        staleTime: 5 * 60 * 1000,
      });
    },

    /**
     * Prefetch next page (for pagination)
     */
    prefetchNextPage: (currentFilters: CharacterFilters) => {
      const nextFilters = { ...currentFilters, page: currentFilters.page + 1 };
      return queryClient.prefetchQuery({
        queryKey: characterKeys.list(nextFilters),
        queryFn: () => fetchCharacters(nextFilters),
        staleTime: 60 * 1000,
      });
    },

    /**
     * Check if characters are already cached
     */
    isCharactersCached: (filters: CharacterFilters) => {
      return (
        queryClient.getQueryData<CharactersResponse>(characterKeys.list(filters)) !== undefined
      );
    },

    /**
     * Check if character is already cached
     */
    isCharacterCached: (id: number) => {
      return queryClient.getQueryData<Character>(characterKeys.detail(id)) !== undefined;
    },
  };
}

// ============================================
// Cache Management Hooks
// ============================================

/**
 * Hook for manual cache operations
 *
 * @example
 * ```tsx
 * const { setCachedCharacters, invalidateLists } = useCharacterCache();
 *
 * // Update cache after mutation
 * setCachedCharacters(filters, newData);
 *
 * // Invalidate all lists
 * invalidateLists();
 * ```
 */
export function useCharacterCache() {
  const queryClient = useQueryClient();

  return {
    /**
     * Get cached characters
     */
    getCachedCharacters: (filters: CharacterFilters) => {
      return queryClient.getQueryData<CharactersResponse>(characterKeys.list(filters));
    },

    /**
     * Get cached character
     */
    getCachedCharacter: (id: number) => {
      return queryClient.getQueryData<Character>(characterKeys.detail(id));
    },

    /**
     * Set cached characters
     */
    setCachedCharacters: (filters: CharacterFilters, data: CharactersResponse) => {
      queryClient.setQueryData(characterKeys.list(filters), data);
    },

    /**
     * Set cached character
     */
    setCachedCharacter: (id: number, data: Character) => {
      queryClient.setQueryData(characterKeys.detail(id), data);
    },

    /**
     * Invalidate all character lists
     */
    invalidateLists: () => {
      return queryClient.invalidateQueries({
        queryKey: characterKeys.lists(),
      });
    },

    /**
     * Invalidate specific character
     */
    invalidateCharacter: (id: number) => {
      return queryClient.invalidateQueries({
        queryKey: characterKeys.detail(id),
      });
    },

    /**
     * Remove cached characters
     */
    removeCharacters: (filters: CharacterFilters) => {
      queryClient.removeQueries({
        queryKey: characterKeys.list(filters),
      });
    },

    /**
     * Clear all character cache
     */
    clearAll: () => {
      queryClient.removeQueries({
        queryKey: characterKeys.all,
      });
    },
  };
}

// ============================================
// Re-exports
// ============================================

export type { CharactersQueryOptions, CharacterQueryOptions };
