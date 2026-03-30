/**
 * Shared API client re-export
 * For non-character API calls, use the characters feature client
 */

export {
  // Core client
  apiClient,
  get,
  post,
  put,
  del,
  apiClientSafe,
  buildQueryString,
  API_BASE_URL,
  DEFAULT_TIMEOUT,
} from '@/features/characters/api/client';

export type { RequestConfig } from '@/features/characters/api/client';

// Re-export error classes for convenience
export {
  ApiClientError,
  NetworkError,
  NotFoundError,
  ValidationError,
  ServerError,
  ParseError,
  createApiError,
  isApiClientError,
  isNetworkError,
  isNotFoundError,
  getErrorMessage,
  getErrorCode,
} from '@/features/characters/types';

export type { ErrorCode, ApiError } from '@/features/characters/types';
