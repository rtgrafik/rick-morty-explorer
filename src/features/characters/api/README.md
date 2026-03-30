# Characters API

Fully typed Rick and Morty API client with server-safe fetch utilities, query
param support, and comprehensive error handling.

## Features

- ✅ **Fully Typed** - Strict TypeScript with no `any` usage
- ✅ **Server-Safe** - Works in Next.js Server Components
- ✅ **Error Handling** - Custom error classes with specific error codes
- ✅ **Runtime Validation** - Type guards for API response validation
- ✅ **Retry Logic** - Automatic retries with exponential backoff
- ✅ **Safe Variants** - Non-throwing functions that return `ApiResult`

## Quick Start

```typescript
import {
  fetchCharacterById,
  fetchCharacters,
  fetchCharactersSafe,
} from '@/features/characters/api';

// Fetch with filters
const data = await fetchCharacters({
  page: 1,
  status: 'alive',
  gender: 'female',
});

// Fetch single character
const character = await fetchCharacterById(1);

// Safe fetch (returns result object)
const result = await fetchCharactersSafe({ page: 1 });
if (result.success) {
  console.log(result.data.results);
} else {
  console.error(result.error.message);
}
```

## API Functions

### Character List

```typescript
// Standard fetch (throws on error)
fetchCharacters(filters?: Partial<CharacterFilters>): Promise<CharactersResponse>

// Safe fetch (returns ApiResult)
fetchCharactersSafe(filters?: Partial<CharacterFilters>): Promise<ApiResult<CharactersResponse>>

// Fetch all pages (use with caution)
fetchAllCharacters(batchSize?: number): Promise<Character[]>
```

### Single Character

```typescript
// Standard fetch
fetchCharacterById(id: number): Promise<Character>

// Safe fetch
fetchCharacterByIdSafe(id: number): Promise<ApiResult<Character>>
```

### Multiple Characters

```typescript
// Standard fetch
fetchCharactersByIds(ids: number[]): Promise<Character[]>

// Safe fetch
fetchCharactersByIdsSafe(ids: number[]): Promise<ApiResult<Character[]>>
```

## Error Handling

### Error Classes

```typescript
import {
  ApiClientError,
  NetworkError,
  NotFoundError,
  ServerError,
  ValidationError,
} from '@/features/characters/types';

try {
  const character = await fetchCharacterById(999999);
} catch (error) {
  if (error instanceof NotFoundError) {
    console.log('Character not found');
  } else if (error instanceof ValidationError) {
    console.log('Invalid request');
  } else if (error instanceof NetworkError) {
    console.log('Network issue');
  } else if (error instanceof ServerError) {
    console.log('Server error');
  }
}
```

### Error Type Guards

```typescript
import {
  getErrorCode,
  getErrorMessage,
  isApiClientError,
  isNotFoundError,
} from '@/features/characters/types';

const message = getErrorMessage(error);
const code = getErrorCode(error); // 'NOT_FOUND' | 'NETWORK_ERROR' | ...
```

## Type Guards

Runtime validation for API responses:

```typescript
import {
  assertCharacter,
  isCharacter,
  isCharacterArray,
  isCharactersResponse,
} from '@/features/characters/types';

// Type guards (return boolean)
if (isCharacter(data)) {
  // data is typed as Character
}

// Assertions (throw if invalid)
assertCharacter(data); // throws if not valid
// data is now typed as Character
```

## Pagination Utilities

```typescript
import { calculatePagination } from '@/features/characters/api';

const { pages, showFirst, showLast } = calculatePagination(
  currentPage: 5,
  totalPages: 20,
  maxVisible: 5
);
// pages: [1, '...', 4, 5, 6, '...', 20]
```

## URL Helpers

```typescript
import {
  buildQueryString,
  getCharacterImageUrl,
  getCharacterUrl,
} from '@/features/characters/api';

getCharacterUrl(1); // '/characters/1'
getCharacterImageUrl(1); // 'https://rickandmortyapi.com/api/character/avatar/1.jpeg'

buildQueryString({ page: 1, status: 'alive' }); // '?page=1&status=alive'
```

## Configuration

```typescript
import { API_BASE_URL, DEFAULT_TIMEOUT } from '@/features/characters/api';

// API_BASE_URL: 'https://rickandmortyapi.com/api'
// DEFAULT_TIMEOUT: 10000 (10 seconds)
```

## Types

```typescript
import type {
  ApiError,
  ApiInfo,
  ApiResult,
  Character,
  CharacterFilters,
  CharactersResponse,
  ErrorCode,
} from '@/features/characters/types';
```
