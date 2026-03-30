/**
 * Enhanced typed API client for Rick and Morty API
 * Server-safe with comprehensive error handling
 */
import {
  ApiClientError,
  createApiError,
  getErrorMessage,
  isApiErrorResponse,
  NetworkError,
  ParseError,
} from '@/features/characters/types';
import type { ApiResult, HttpMethod } from '@/features/characters/types';

// API Configuration
const API_BASE_URL = 'https://rickandmortyapi.com/api';
const DEFAULT_TIMEOUT = 10000; // 10 seconds

// ============================================
// Request Configuration
// ============================================

interface RequestConfig extends Omit<RequestInit, 'method' | 'body'> {
  timeout?: number;
  retries?: number;
}

// ============================================
// URL Builder
// ============================================

/**
 * Build full API URL from endpoint
 */
function buildUrl(endpoint: string): string {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${API_BASE_URL}/${cleanEndpoint}`;
}

/**
 * Build query string from parameters
 */
export function buildQueryString(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

// ============================================
// Fetch with Timeout
// ============================================

/**
 * Fetch with timeout support
 */
async function fetchWithTimeout(
  url: string,
  config: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new NetworkError(`Request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

// ============================================
// Response Handler
// ============================================

/**
 * Parse JSON response with error handling
 */
async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');

  if (!contentType?.includes('application/json')) {
    throw new ParseError(`Expected JSON response, got: ${contentType}`);
  }

  try {
    const data = (await response.json()) as unknown;
    return data as T;
  } catch (error) {
    throw new ParseError('Failed to parse JSON response', error);
  }
}

/**
 * Handle HTTP error responses
 */
async function handleErrorResponse(response: Response): Promise<never> {
  const statusCode = response.status;

  // Try to parse error message from response
  let errorMessage = `HTTP error! status: ${statusCode}`;

  try {
    const errorData = (await response.json()) as unknown;
    if (isApiErrorResponse(errorData)) {
      errorMessage = errorData.error;
    }
  } catch {
    // If parsing fails, use status text
    errorMessage = response.statusText || errorMessage;
  }

  throw createApiError(statusCode, errorMessage);
}

// ============================================
// Main API Client
// ============================================

/**
 * Make a typed API request
 * Server-safe fetch with timeout, retries, and error handling
 */
export async function apiClient<T>(
  endpoint: string,
  method: HttpMethod = 'GET',
  body?: unknown,
  config: RequestConfig = {}
): Promise<T> {
  const { timeout = DEFAULT_TIMEOUT, retries = 0, ...fetchConfig } = config;

  const url = buildUrl(endpoint);

  const requestConfig: RequestInit = {
    ...fetchConfig,
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...fetchConfig.headers,
    },
  };

  if (body && method !== 'GET') {
    requestConfig.body = JSON.stringify(body);
  }

  let lastError: Error | undefined;

  // Retry logic
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, requestConfig, timeout);

      if (!response.ok) {
        await handleErrorResponse(response);
      }

      return await parseResponse<T>(response);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(getErrorMessage(error));

      // Don't retry on client errors (4xx)
      if (error instanceof ApiClientError && error.statusCode >= 400 && error.statusCode < 500) {
        throw error;
      }

      // Wait before retry (exponential backoff)
      if (attempt < retries) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  // If we exhausted retries, throw the last error
  if (lastError instanceof ApiClientError) {
    throw lastError;
  }

  throw new NetworkError(getErrorMessage(lastError), lastError);
}

// ============================================
// Convenience Methods
// ============================================

/**
 * GET request
 */
export function get<T>(endpoint: string, config?: RequestConfig): Promise<T> {
  return apiClient<T>(endpoint, 'GET', undefined, config);
}

/**
 * POST request
 */
export function post<T>(endpoint: string, body: unknown, config?: RequestConfig): Promise<T> {
  return apiClient<T>(endpoint, 'POST', body, config);
}

/**
 * PUT request
 */
export function put<T>(endpoint: string, body: unknown, config?: RequestConfig): Promise<T> {
  return apiClient<T>(endpoint, 'PUT', body, config);
}

/**
 * DELETE request
 */
export function del<T>(endpoint: string, config?: RequestConfig): Promise<T> {
  return apiClient<T>(endpoint, 'DELETE', undefined, config);
}

// ============================================
// Result-based API (no throwing)
// ============================================

/**
 * Make API request and return result object instead of throwing
 */
export async function apiClientSafe<T>(
  endpoint: string,
  method: HttpMethod = 'GET',
  body?: unknown,
  config: RequestConfig = {}
): Promise<ApiResult<T>> {
  try {
    const data = await apiClient<T>(endpoint, method, body, config);
    return { success: true, data };
  } catch (error) {
    const apiError =
      error instanceof ApiClientError
        ? error
        : new ApiClientError(getErrorMessage(error), 0, 'UNKNOWN_ERROR', error);

    return {
      success: false,
      error: {
        message: apiError.message,
        statusCode: apiError.statusCode,
        code: apiError.code,
      },
    };
  }
}

// ============================================
// Re-exports
// ============================================

export { API_BASE_URL, DEFAULT_TIMEOUT };
export type { RequestConfig };
