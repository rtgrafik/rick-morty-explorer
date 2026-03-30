/**
 * Character API module
 * Fully typed API functions for Rick and Morty character endpoints
 */
import {
  assertCharacter,
  isCharacter,
  isCharacterArray,
  isCharactersResponse,
  NotFoundError,
  ValidationError,
} from '@/features/characters/types';
import type {
  ApiResult,
  Character,
  CharacterFilters,
  CharactersResponse,
  FilterGender,
  FilterStatus,
} from '@/features/characters/types';

import { apiClientSafe, buildQueryString, get } from './client';

// ============================================
// Constants
// ============================================

const ENDPOINTS = {
  CHARACTER: '/character',
  CHARACTER_BY_ID: (id: number): `/character/${number}` => `/character/${id}`,
  CHARACTERS_BY_IDS: (ids: string): `/character/${string}` => `/character/${ids}`,
} as const;

const DEFAULT_FILTERS: Required<CharacterFilters> = {
  page: 1,
  status: null,
  gender: null,
};

// ============================================
// Query Param Builders
// ============================================

/**
 * Build query parameters for character list
 */
function buildCharacterQueryParams(filters: CharacterFilters): Record<string, string | undefined> {
  const params: Record<string, string | undefined> = {
    page: String(filters.page),
  };

  // Only add status if it's not null
  if (filters.status !== null) {
    params['status'] = filters.status;
  }

  // Only add gender if it's not null
  if (filters.gender !== null) {
    params['gender'] = filters.gender;
  }

  return params;
}

/**
 * Validate and normalize filters
 */
function normalizeFilters(filters: Partial<CharacterFilters> = {}): CharacterFilters {
  const page = Math.max(1, filters.page ?? DEFAULT_FILTERS.page);

  // Validate status
  let status: FilterStatus | null = null;
  if (filters.status !== undefined && filters.status !== null) {
    const validStatuses: FilterStatus[] = ['alive', 'dead', 'unknown'];
    status = validStatuses.includes(filters.status) ? filters.status : null;
  }

  // Validate gender
  let gender: FilterGender | null = null;
  if (filters.gender !== undefined && filters.gender !== null) {
    const validGenders: FilterGender[] = ['female', 'male', 'genderless', 'unknown'];
    gender = validGenders.includes(filters.gender) ? filters.gender : null;
  }

  return { page, status, gender };
}

// ============================================
// Character List
// ============================================

/**
 * Fetch paginated characters with filters
 * Server-safe for Next.js App Router
 *
 * @example
 * ```typescript
 * // Get all characters (page 1)
 * const data = await fetchCharacters();
 *
 * // Get alive female characters on page 2
 * const data = await fetchCharacters({
 *   page: 2,
 *   status: 'alive',
 *   gender: 'female'
 * });
 * ```
 */
export async function fetchCharacters(
  filters: Partial<CharacterFilters> = {}
): Promise<CharactersResponse> {
  const normalizedFilters = normalizeFilters(filters);
  const queryParams = buildCharacterQueryParams(normalizedFilters);
  const queryString = buildQueryString(queryParams);

  const endpoint = `${ENDPOINTS.CHARACTER}${queryString}`;
  const response = await get<CharactersResponse>(endpoint);

  // Runtime validation
  if (!isCharactersResponse(response)) {
    throw new ValidationError('Invalid response structure from API');
  }

  return response;
}

/**
 * Fetch characters safely (returns result instead of throwing)
 */
export async function fetchCharactersSafe(
  filters: Partial<CharacterFilters> = {}
): Promise<ApiResult<CharactersResponse>> {
  const result = await apiClientSafe<CharactersResponse>(
    `${ENDPOINTS.CHARACTER}${buildQueryString(buildCharacterQueryParams(normalizeFilters(filters)))}`,
    'GET'
  );

  if (result.success && !isCharactersResponse(result.data)) {
    return {
      success: false,
      error: {
        message: 'Invalid response structure from API',
        statusCode: 0,
        code: 'VALIDATION_ERROR',
      },
    };
  }

  return result;
}

// ============================================
// Single Character
// ============================================

/**
 * Fetch a single character by ID
 *
 * @example
 * ```typescript
 * const character = await fetchCharacterById(1);
 * // Character { id: 1, name: 'Rick Sanchez', ... }
 * ```
 */
export async function fetchCharacterById(id: number): Promise<Character> {
  if (!Number.isFinite(id) || id <= 0) {
    throw new ValidationError(`Invalid character ID: ${id}`);
  }

  try {
    const response = await get<Character>(ENDPOINTS.CHARACTER_BY_ID(id));

    // Runtime validation
    assertCharacter(response);

    return response;
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw new NotFoundError('Character', id);
    }
    throw error;
  }
}

/**
 * Fetch character by ID safely
 */
export async function fetchCharacterByIdSafe(id: number): Promise<ApiResult<Character>> {
  if (!Number.isFinite(id) || id <= 0) {
    return {
      success: false,
      error: {
        message: `Invalid character ID: ${id}`,
        statusCode: 422,
        code: 'VALIDATION_ERROR',
      },
    };
  }

  const result = await apiClientSafe<Character>(ENDPOINTS.CHARACTER_BY_ID(id), 'GET');

  if (result.success && !isCharacter(result.data)) {
    return {
      success: false,
      error: {
        message: 'Invalid character data received',
        statusCode: 0,
        code: 'VALIDATION_ERROR',
      },
    };
  }

  return result;
}

// ============================================
// Multiple Characters
// ============================================

/**
 * Fetch multiple characters by IDs
 * Optimized: single ID returns array with one item
 *
 * @example
 * ```typescript
 * const characters = await fetchCharactersByIds([1, 2, 3]);
 * // [Character, Character, Character]
 * ```
 */
export async function fetchCharactersByIds(ids: number[]): Promise<Character[]> {
  // Validate input
  if (!Array.isArray(ids)) {
    throw new ValidationError('IDs must be an array');
  }

  // Filter out invalid IDs
  const validIds = ids.filter((id): id is number => Number.isFinite(id) && id > 0);

  if (validIds.length === 0) {
    return [];
  }

  if (validIds.length === 1) {
    const firstId = validIds[0];
    if (firstId === undefined) {
      return [];
    }
    const character = await fetchCharacterById(firstId);
    return [character];
  }

  const idsString = validIds.join(',');
  const response = await get<Character | Character[]>(ENDPOINTS.CHARACTERS_BY_IDS(idsString));

  // API returns single object for one ID, array for multiple
  const characters = Array.isArray(response) ? response : [response];

  // Validate all characters
  if (!isCharacterArray(characters)) {
    throw new ValidationError('Invalid characters data received');
  }

  return characters;
}

/**
 * Fetch characters by IDs safely
 */
export async function fetchCharactersByIdsSafe(ids: number[]): Promise<ApiResult<Character[]>> {
  if (!Array.isArray(ids)) {
    return {
      success: false,
      error: {
        message: 'IDs must be an array',
        statusCode: 422,
        code: 'VALIDATION_ERROR',
      },
    };
  }

  const validIds = ids.filter((id): id is number => Number.isFinite(id) && id > 0);

  if (validIds.length === 0) {
    return { success: true, data: [] };
  }

  if (validIds.length === 1) {
    const firstId = validIds[0];
    if (firstId === undefined) {
      return { success: true, data: [] };
    }
    const result = await fetchCharacterByIdSafe(firstId);
    if (result.success) {
      return { success: true, data: [result.data] };
    }
    return result;
  }

  const idsString = validIds.join(',');
  const result = await apiClientSafe<Character | Character[]>(
    ENDPOINTS.CHARACTERS_BY_IDS(idsString),
    'GET'
  );

  if (!result.success) {
    return result;
  }

  const characters = Array.isArray(result.data) ? result.data : [result.data];

  if (!isCharacterArray(characters)) {
    return {
      success: false,
      error: {
        message: 'Invalid characters data received',
        statusCode: 0,
        code: 'VALIDATION_ERROR',
      },
    };
  }

  return { success: true, data: characters };
}

// ============================================
// Pagination Utilities
// ============================================

/**
 * Get all characters across all pages
 * Note: This makes multiple API calls, use with caution
 */
export async function fetchAllCharacters(batchSize = 20): Promise<Character[]> {
  const allCharacters: Character[] = [];
  let currentPage = 1;
  let hasMore = true;

  while (hasMore && currentPage <= batchSize) {
    const response = await fetchCharacters({ page: currentPage });
    allCharacters.push(...response.results);

    hasMore = response.info.next !== null;
    currentPage++;
  }

  return allCharacters;
}

/**
 * Calculate pagination metadata
 */
export function calculatePagination(
  currentPage: number,
  totalPages: number,
  maxVisible = 5
): {
  pages: Array<number | string>;
  showFirst: boolean;
  showLast: boolean;
} {
  const pages: Array<number | string> = [];

  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return { pages, showFirst: false, showLast: false };
  }

  const halfVisible = Math.floor(maxVisible / 2);
  let startPage = Math.max(1, currentPage - halfVisible);
  const endPage = Math.min(totalPages, startPage + maxVisible - 1);

  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  if (startPage > 1) {
    pages.push(1);
    if (startPage > 2) {
      pages.push('...');
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pages.push('...');
    }
    pages.push(totalPages);
  }

  return {
    pages,
    showFirst: startPage > 1,
    showLast: endPage < totalPages,
  };
}

// ============================================
// URL Helpers
// ============================================

/**
 * Build character detail URL
 */
export function getCharacterUrl(id: number): string {
  return `/characters/${id}`;
}

/**
 * Build character image URL
 */
export function getCharacterImageUrl(id: number): string {
  return `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`;
}

// ============================================
// Re-exports
// ============================================

export { ENDPOINTS, DEFAULT_FILTERS };

export {
  type Character,
  type CharactersResponse,
  type CharacterFilters,
} from '@/features/characters/types';
