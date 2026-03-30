/**
 * Character feature types
 * Comprehensive type definitions with runtime validation
 */

// API Types
export * from './api-types';

// Type Guards
export * from './guards';

// Error Classes
export * from './errors';

// Legacy re-exports for backward compatibility
export type {
  Character,
  CharactersResponse,
  CharacterFilters,
  CharacterStatus,
  CharacterGender,
  ApiInfo,
  FilterOption,
} from './api-types';
