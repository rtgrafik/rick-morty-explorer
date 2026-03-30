# API Architecture

## Overview

The API layer is fully typed with comprehensive error handling, runtime
validation, and server-safe utilities.

```
src/features/characters/api/
├── client.ts       # Base HTTP client with error handling
├── characters.ts   # Character API functions
├── index.ts        # Public exports
└── README.md       # Documentation
```

## Type System

```
src/features/characters/types/
├── api-types.ts    # Core TypeScript definitions
├── guards.ts       # Runtime type validation
├── errors.ts       # Error classes & utilities
└── index.ts        # Consolidated exports
```

## Key Features

### 1. Fully Typed

```typescript
// No 'any' anywhere
async function fetchCharacters(
  filters: Partial<CharacterFilters>
): Promise<CharactersResponse> {
  // Fully typed request and response
}
```

### 2. Error Handling

```typescript
// Specific error types
export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: ErrorCode,
    cause?: unknown
  ) {
    super(message, { cause });
  }
}

// Usage
try {
  const data = await fetchCharacterById(1);
} catch (error) {
  if (error instanceof NotFoundError) {
    // Handle 404
  } else if (error instanceof NetworkError) {
    // Handle network issue
  }
}
```

### 3. Runtime Validation

```typescript
// Type guards ensure data matches types
if (!isCharactersResponse(response)) {
  throw new ValidationError('Invalid response structure');
}

// Safe access with type narrowing
const result = await fetchCharactersSafe({ page: 1 });
if (result.success) {
  result.data.results; // Character[] - fully typed
}
```

### 4. Server-Safe

All functions work in both Server and Client Components:

```typescript
// Server Component
export default async function Page() {
  const data = await fetchCharacters({ page: 1 }); // ✅ Works
}

// Client Component
('use client');
const { data } = useQuery({
  queryFn: () => fetchCharacters({ page: 1 }), // ✅ Works
});
```

## API Client

### Base Client (`client.ts`)

```typescript
// Core HTTP client
export async function apiClient<T>(
  endpoint: string,
  method: HttpMethod = 'GET',
  body?: unknown,
  config?: RequestConfig
): Promise<T>

// Convenience methods
export function get<T>(endpoint: string): Promise<T>
export function post<T>(endpoint: string, body: unknown): Promise<T>
export function put<T>(endpoint: string, body: unknown): Promise<T>
export function del<T>(endpoint: string): Promise<T>

// Safe variant (returns result object)
export async function apiClientSafe<T>(...): Promise<ApiResult<T>>
```

### Features

- **Timeout support** - Configurable request timeout (default: 10s)
- **Automatic retries** - Exponential backoff for failed requests
- **Error classification** - HTTP errors mapped to specific error classes
- **JSON parsing** - Safe parsing with validation

## Characters API (`characters.ts`)

### Main Functions

```typescript
// List characters with filters
fetchCharacters(filters?: Partial<CharacterFilters>): Promise<CharactersResponse>

// Single character
fetchCharacterById(id: number): Promise<Character>

// Multiple characters
fetchCharactersByIds(ids: number[]): Promise<Character[]>
```

### Safe Variants

Non-throwing functions that return `ApiResult<T>`:

```typescript
fetchCharactersSafe(filters?): Promise<ApiResult<CharactersResponse>>
fetchCharacterByIdSafe(id): Promise<ApiResult<Character>>
fetchCharactersByIdsSafe(ids): Promise<ApiResult<Character[]>>
```

### Utilities

```typescript
// Build pagination display
calculatePagination(currentPage, totalPages, maxVisible);

// URL helpers
getCharacterUrl(id);
getCharacterImageUrl(id);
buildQueryString(params);
```

## Type Guards (`guards.ts`)

Runtime validation functions:

```typescript
isApiStatus(value): value is ApiStatus
isApiGender(value): value is ApiGender
isCharacter(value): value is Character
isCharactersResponse(value): value is CharactersResponse
isCharacterArray(value): value is Character[]

// Assertions (throw if invalid)
assertCharacter(value): asserts value is Character
assertCharactersResponse(value): asserts value is CharactersResponse
```

## Error Classes (`errors.ts`)

```typescript
ApiClientError; // Base error class
NetworkError; // Network/request failure
NotFoundError; // 404 responses
ValidationError; // 422/invalid data
ServerError; // 5xx responses
ParseError; // JSON parsing failure
```

### Error Utilities

```typescript
createApiError(statusCode, message): ApiClientError
isApiClientError(error): error is ApiClientError
isNotFoundError(error): error is NotFoundError
getErrorMessage(error): string
getErrorCode(error): ErrorCode
```

## Usage Examples

### Basic Fetching

```typescript
import { fetchCharacters } from '@/features/characters/api';

const data = await fetchCharacters({
  page: 1,
  status: 'alive',
  gender: 'female',
});
```

### With Error Handling

```typescript
import {
  fetchCharacterById,
  NotFoundError,
  NetworkError
} from '@/features/characters/api';

try {
  const character = await fetchCharacterById(1);
} catch (error) {
  if (error instanceof NotFoundError) {
    return <div>Character not found</div>;
  }
  if (error instanceof NetworkError) {
    return <div>Check your connection</div>;
  }
  throw error;
}
```

### Safe Fetching

```typescript
import { fetchCharactersSafe } from '@/features/characters/api';

const result = await fetchCharactersSafe({ page: 1 });

if (result.success) {
  return <CharacterList characters={result.data.results} />;
} else {
  return <Error message={result.error.message} />;
}
```

### With TanStack Query

```typescript
import { useQuery } from '@tanstack/react-query';

import { characterKeys, fetchCharacters } from '@/features/characters/api';

const { data, error, isLoading } = useQuery({
  queryKey: characterKeys.list({ page: 1 }),
  queryFn: () => fetchCharacters({ page: 1 }),
});
```

## Best Practices

1. **Use Safe Variants** for user-initiated actions where errors are expected
2. **Use Standard Functions** for SSR where errors should fail fast
3. **Validate Responses** with type guards when integrating external APIs
4. **Handle Specific Errors** using error class checks
5. **Use Type Guards** before accessing nested data
