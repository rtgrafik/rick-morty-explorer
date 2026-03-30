# SSR Page Implementation

## Overview

The main page (`src/app/page.tsx`) is implemented as a fully server-side
rendered (SSR) App Router page with clean loading, empty, and error states.

## Features

### 1. Server-Side Data Fetching

```typescript
// Page reads searchParams and fetches data on the server
export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const filters = parseSearchParams(params);

  return (
    <Suspense fallback={<CharacterListLoading />}>
      <CharacterListServer filters={filters} />
    </Suspense>
  );
}
```

### 2. URL State Management

Filters are read from `searchParams` on the server:

- `page`: Page number (default: 1)
- `status`: Character status filter (alive, dead, unknown)
- `gender`: Character gender filter (female, male, genderless, unknown)

```typescript
const filters = parseSearchParams({
  page: '2',
  status: 'alive',
  gender: 'female',
});
// Result: { page: 2, status: 'alive', gender: 'female' }
```

### 3. React Suspense for Loading States

```typescript
<Suspense
  key={suspenseKey} // Unique key triggers new loading state on filter change
  fallback={<CharacterListLoading />}
>
  <CharacterListServer filters={filters} />
</Suspense>
```

The `suspenseKey` ensures the loading state is shown when filters change.

## UI States

### Loading State

```typescript
function CharacterListLoading() {
  return <CharacterListSkeleton count={8} showHeader />;
}
```

Shows 8 skeleton cards with header and pagination placeholder.

### Empty State

```typescript
<CharacterEmpty hasFilters={hasActiveFilters} />
```

- Shows when no characters match the filters
- Different message for "no filters" vs "filters applied"
- Includes "Clear all filters" button when filters are active

### Error State

```typescript
<CharacterError error={error} reset={() => window.location.reload()} />
```

- Network errors: Shows connection error with retry button
- Not found errors: Shows 404-style message
- Generic errors: Shows error message with details

## File Structure

```
src/app/
├── page.tsx           # Main SSR page
├── error.tsx          # Error boundary for the route
├── layout.tsx         # Root layout
├── not-found.tsx      # 404 page
└── globals.css        # Global styles

src/features/characters/components/
├── character-list.tsx      # Main list component
├── character-skeleton.tsx  # Loading skeletons
├── character-empty.tsx     # Empty state
└── character-error.tsx     # Error state
```

## API Integration

### Server Component Data Fetching

```typescript
async function CharacterListServer({ filters }: CharacterListServerProps) {
  try {
    const data = await fetchCharacters(filters);
    return <CharacterList {...data} />;
  } catch (error) {
    // Handle specific error types
    if (isNotFoundError(error)) {
      return <CharacterError error={error} reset={() => {}} />;
    }
    // ...
  }
}
```

### Error Type Handling

The page handles specific error types:

- `NotFoundError`: Resource not found (404)
- `NetworkError`: Connection issues
- `ApiClientError`: Generic API errors

## Metadata & SEO

```typescript
export const metadata = {
  title: 'Rick and Morty Explorer | Characters',
  description: 'Browse all characters from the Rick and Morty universe...',
};
```

## Performance

- **ISR**: Page revalidates every 60 seconds
- **Dynamic Rendering**: Forces dynamic rendering when search params change
- **Suspense**: Shows loading state immediately while data fetches
- **Server Fetching**: Reduces client-side JavaScript

## Usage Examples

### Direct URL Access

```
/?page=2&status=alive&gender=female
```

Server renders page 2 with alive female characters.

### Filter Change

When user changes filters via `FilterBar`:

1. Client updates URL via nuqs
2. Next.js navigates to new URL
3. Server renders page with new filters
4. Suspense shows loading state
5. New data is fetched and rendered

## Error Recovery

Users can recover from errors:

- **Retry button**: Reloads the same page
- **Clear filters**: Removes all filters
- **Go home**: Returns to base URL

## Accessibility

- Proper heading hierarchy
- ARIA labels on interactive elements
- Keyboard navigation support
- Screen reader friendly error messages
