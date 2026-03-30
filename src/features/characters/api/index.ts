/**
 * Characters API exports
 *
 * @example
 * ```typescript
 * import {
 *   fetchCharacters,
 *   fetchCharacterById,
 *   fetchCharactersSafe
 * } from '@/features/characters/api';
 *
 * // With error throwing
 * const data = await fetchCharacters({ page: 1, status: 'alive' });
 *
 * // Safe (returns result object)
 * const result = await fetchCharactersSafe({ page: 1 });
 * if (result.success) {
 *   console.log(result.data.results);
 * } else {
 *   console.error(result.error.message);
 * }
 * ```
 */

// API Functions
export {
  // Main fetch functions
  fetchCharacters,
  fetchCharacterById,
  fetchCharactersByIds,
  fetchAllCharacters,

  // Safe variants (return ApiResult)
  fetchCharactersSafe,
  fetchCharacterByIdSafe,
  fetchCharactersByIdsSafe,

  // Utilities
  calculatePagination,
  getCharacterUrl,
  getCharacterImageUrl,

  // Constants
  ENDPOINTS,
  DEFAULT_FILTERS,
} from './characters';

// Client utilities
export {
  get,
  post,
  put,
  del,
  apiClientSafe,
  buildQueryString,
  API_BASE_URL,
  DEFAULT_TIMEOUT,
} from './client';

// Types
export type { RequestConfig } from './client';

// Re-export types from types module
export type {
  Character,
  CharactersResponse,
  CharacterFilters,
  CharacterStatus,
  CharacterGender,
  ApiInfo,
  ApiResult,
} from '@/features/characters/types';
