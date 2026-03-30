/**
 * Extended API type definitions with runtime validation support
 * All types are strictly typed with no `any` usage
 */

// ============================================
// Character Status Types
// ============================================

/** Valid status values from the API */
export const VALID_STATUSES = ['Alive', 'Dead', 'unknown'] as const;
export type ApiStatus = (typeof VALID_STATUSES)[number];

/** Filter status values (lowercase for API queries) */
export const VALID_FILTER_STATUSES = ['alive', 'dead', 'unknown'] as const;
export type FilterStatus = (typeof VALID_FILTER_STATUSES)[number];

/** Status filter type (includes null for 'all' option) */
export type CharacterStatus = FilterStatus | null;

// ============================================
// Character Gender Types
// ============================================

/** Valid gender values from the API */
export const VALID_GENDERS = ['Female', 'Male', 'Genderless', 'unknown'] as const;
export type ApiGender = (typeof VALID_GENDERS)[number];

/** Filter gender values (lowercase for API queries) */
export const VALID_FILTER_GENDERS = ['female', 'male', 'genderless', 'unknown'] as const;
export type FilterGender = (typeof VALID_FILTER_GENDERS)[number];

/** Gender filter type (includes null for 'all' option) */
export type CharacterGender = FilterGender | null;

// ============================================
// API Response Types
// ============================================

/** API Info for pagination */
export interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

/** Location reference in character data */
export interface CharacterLocation {
  name: string;
  url: string;
}

/** Full Character type from API */
export interface Character {
  id: number;
  name: string;
  status: ApiStatus;
  species: string;
  type: string;
  gender: ApiGender;
  origin: CharacterLocation;
  location: CharacterLocation;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

/** API Response for character list */
export interface CharactersResponse {
  info: ApiInfo;
  results: Character[];
}

/** API Error response */
export interface ApiErrorResponse {
  error: string;
}

// ============================================
// Filter Types
// ============================================

/** Filter parameters for API requests */
export interface CharacterFilters {
  page: number;
  status: CharacterStatus;
  gender: CharacterGender;
}

/** Query parameters shape for URL building */
export interface CharacterQueryParams {
  page: string;
  status?: string;
  gender?: string;
  name?: string;
}

/** Filter option for UI dropdowns */
export interface FilterOption {
  value: string;
  label: string;
}

// ============================================
// Request/Response Types
// ============================================

/** HTTP methods supported */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

/** API request configuration */
export interface ApiRequestConfig {
  method: HttpMethod;
  headers?: Record<string, string>;
  body?: string;
}

/** Pagination params for API requests */
export interface PaginationParams {
  page: number;
  limit?: number;
}

/** API endpoint paths */
export type ApiEndpoint = '/character' | `/character/${number}` | `/character/${string}`;

// ============================================
// Utility Types
// ============================================

/** Result type for API operations */
export type ApiResult<T> = { success: true; data: T } | { success: false; error: ApiError };

/** API Error with code */
export interface ApiError {
  message: string;
  statusCode: number;
  code: ErrorCode;
}

/** Error codes for typed error handling */
export type ErrorCode =
  | 'NETWORK_ERROR'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'SERVER_ERROR'
  | 'UNKNOWN_ERROR'
  | 'PARSE_ERROR';
