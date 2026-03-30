/**
 * Character feature hooks
 *
 * TanStack Query hooks for data fetching with:
 * - Full TypeScript support
 * - SSR hydration compatibility
 * - No useEffect-based fetching
 *
 * Data Flow:
 * 1. Server prefetches data (SSR)
 * 2. Data is dehydrated and sent to client
 * 3. Client hydrates with initial data
 * 4. TanStack Query manages background updates
 */

// Main query hooks
export {
  // Query keys for cache management
  characterKeys,

  // Standard query hooks
  useCharacters,
  useCharacter,

  // Suspense query hooks (for use with Suspense boundaries)
  useCharactersSuspense,
  useCharacterSuspense,

  // Safe query hooks (return null on error)
  useCharactersSafe,
  useCharacterSafe,

  // Prefetch hooks
  usePrefetchCharacters,

  // Cache management
  useCharacterCache,

  // Types
  type CharactersQueryOptions,
  type CharacterQueryOptions,
} from './use-characters';

// URL filter hooks
export {
  useCharacterFilters,
  type StatusValue,
  type GenderValue,
  type FilterState,
  type ApiFilters,
} from './use-character-filters';

// Re-export types for convenience
export type {
  CharacterFilters,
  CharactersResponse,
  Character,
  ApiError,
} from '@/features/characters/types';
