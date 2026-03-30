/**
 * Custom error classes for API error handling
 * Each error type has a specific code for programmatic handling
 */
import type { ErrorCode } from './api-types';

// ============================================
// Base API Error
// ============================================

/**
 * Base class for all API errors
 */
export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: ErrorCode,
    cause?: unknown
  ) {
    super(message, { cause });
    this.name = 'ApiClientError';

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiClientError);
    }
  }

  /**
   * Check if error is a network error
   */
  isNetworkError(): boolean {
    return this.code === 'NETWORK_ERROR';
  }

  /**
   * Check if error is a not found error
   */
  isNotFound(): boolean {
    return this.statusCode === 404 || this.code === 'NOT_FOUND';
  }

  /**
   * Check if error is a validation error
   */
  isValidationError(): boolean {
    return this.statusCode === 422 || this.code === 'VALIDATION_ERROR';
  }

  /**
   * Check if error is a server error
   */
  isServerError(): boolean {
    return this.statusCode >= 500 || this.code === 'SERVER_ERROR';
  }

  /**
   * Convert to plain object for serialization
   */
  toJSON(): { message: string; statusCode: number; code: ErrorCode } {
    return {
      message: this.message,
      statusCode: this.statusCode,
      code: this.code,
    };
  }
}

// ============================================
// Specific Error Types
// ============================================

/**
 * Error thrown when a network request fails
 */
export class NetworkError extends ApiClientError {
  constructor(message = 'Network error occurred', cause?: unknown) {
    super(message, 0, 'NETWORK_ERROR', cause);
    this.name = 'NetworkError';
  }
}

/**
 * Error thrown when a resource is not found (404)
 */
export class NotFoundError extends ApiClientError {
  constructor(resource: string, id: string | number) {
    super(`${resource} with id "${id}" not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

/**
 * Error thrown when request validation fails (422)
 */
export class ValidationError extends ApiClientError {
  constructor(
    message: string,
    public readonly fieldErrors?: Record<string, string[]>
  ) {
    super(message, 422, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

/**
 * Error thrown when the server returns an error (5xx)
 */
export class ServerError extends ApiClientError {
  constructor(message = 'Internal server error', statusCode = 500) {
    super(message, statusCode, 'SERVER_ERROR');
    this.name = 'ServerError';
  }
}

/**
 * Error thrown when response parsing fails
 */
export class ParseError extends ApiClientError {
  constructor(message = 'Failed to parse response', cause?: unknown) {
    super(message, 0, 'PARSE_ERROR', cause);
    this.name = 'ParseError';
  }
}

// ============================================
// Error Factory
// ============================================

/**
 * Create appropriate error based on HTTP status code
 */
export function createApiError(statusCode: number, message: string): ApiClientError {
  switch (statusCode) {
    case 404:
      return new NotFoundError('Resource', 'unknown');
    case 422:
      return new ValidationError(message);
    case 500:
    case 502:
    case 503:
    case 504:
      return new ServerError(message, statusCode);
    default:
      if (statusCode >= 500) {
        return new ServerError(message, statusCode);
      }
      return new ApiClientError(message, statusCode, 'UNKNOWN_ERROR');
  }
}

// ============================================
// Error Type Guards
// ============================================

/**
 * Check if error is an ApiClientError
 */
export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

/**
 * Check if error is a NetworkError
 */
export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}

/**
 * Check if error is a NotFoundError
 */
export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

/**
 * Get error message safely from unknown error
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'An unknown error occurred';
}

/**
 * Get error code safely from unknown error
 */
export function getErrorCode(error: unknown): ErrorCode {
  if (isApiClientError(error)) {
    return error.code;
  }
  return 'UNKNOWN_ERROR';
}
