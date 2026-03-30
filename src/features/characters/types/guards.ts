/**
 * Type guards for runtime type validation
 * Ensures data from API matches expected types
 */
import {
  type ApiErrorResponse,
  type ApiGender,
  type ApiInfo,
  type ApiStatus,
  type Character,
  type CharactersResponse,
  type FilterGender,
  type FilterStatus,
  VALID_FILTER_GENDERS,
  VALID_FILTER_STATUSES,
  VALID_GENDERS,
  VALID_STATUSES,
} from './api-types';

// ============================================
// String Literal Guards
// ============================================

/**
 * Check if value is a valid API status
 */
export function isApiStatus(value: unknown): value is ApiStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value as ApiStatus);
}

/**
 * Check if value is a valid API gender
 */
export function isApiGender(value: unknown): value is ApiGender {
  return typeof value === 'string' && VALID_GENDERS.includes(value as ApiGender);
}

/**
 * Check if value is a valid filter status
 */
export function isFilterStatus(value: unknown): value is FilterStatus {
  return typeof value === 'string' && VALID_FILTER_STATUSES.includes(value as FilterStatus);
}

/**
 * Check if value is a valid filter gender
 */
export function isFilterGender(value: unknown): value is FilterGender {
  return typeof value === 'string' && VALID_FILTER_GENDERS.includes(value as FilterGender);
}

// ============================================
// Object Guards
// ============================================

/**
 * Check if value is a valid ApiInfo object
 */
export function isApiInfo(value: unknown): value is ApiInfo {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const info = value as Record<string, unknown>;

  return (
    typeof info['count'] === 'number' &&
    typeof info['pages'] === 'number' &&
    (info['next'] === null || typeof info['next'] === 'string') &&
    (info['prev'] === null || typeof info['prev'] === 'string')
  );
}

/**
 * Check if value is a valid Character object
 */
export function isCharacter(value: unknown): value is Character {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const char = value as Record<string, unknown>;

  // Check primitive fields
  if (
    typeof char['id'] !== 'number' ||
    typeof char['name'] !== 'string' ||
    typeof char['species'] !== 'string' ||
    typeof char['type'] !== 'string' ||
    typeof char['image'] !== 'string' ||
    typeof char['url'] !== 'string' ||
    typeof char['created'] !== 'string'
  ) {
    return false;
  }

  // Check status
  if (!isApiStatus(char['status'])) {
    return false;
  }

  // Check gender
  if (!isApiGender(char['gender'])) {
    return false;
  }

  // Check episode array
  if (
    !Array.isArray(char['episode']) ||
    !char['episode'].every((e): e is string => typeof e === 'string')
  ) {
    return false;
  }

  // Check origin and location objects
  const isValidLocation = (loc: unknown): boolean => {
    if (typeof loc !== 'object' || loc === null) return false;
    const location = loc as Record<string, unknown>;
    return typeof location['name'] === 'string' && typeof location['url'] === 'string';
  };

  if (!isValidLocation(char['origin']) || !isValidLocation(char['location'])) {
    return false;
  }

  return true;
}

/**
 * Check if value is a valid CharactersResponse
 */
export function isCharactersResponse(value: unknown): value is CharactersResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  // Check info
  if (!isApiInfo(response['info'])) {
    return false;
  }

  // Check results array
  if (!Array.isArray(response['results'])) {
    return false;
  }

  return response['results'].every(isCharacter);
}

/**
 * Check if value is a valid API error response
 */
export function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const error = value as Record<string, unknown>;
  return typeof error['error'] === 'string';
}

// ============================================
// Array Guards
// ============================================

/**
 * Check if value is an array of Characters
 */
export function isCharacterArray(value: unknown): value is Character[] {
  return Array.isArray(value) && value.every(isCharacter);
}

// ============================================
// Validation Helpers
// ============================================

/**
 * Assert that value is a Character, throw if not
 */
export function assertCharacter(value: unknown): asserts value is Character {
  if (!isCharacter(value)) {
    throw new Error('Invalid Character object');
  }
}

/**
 * Assert that value is a CharactersResponse, throw if not
 */
export function assertCharactersResponse(value: unknown): asserts value is CharactersResponse {
  if (!isCharactersResponse(value)) {
    throw new Error('Invalid CharactersResponse object');
  }
}
