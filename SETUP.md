# Setup Guide: shadcn/ui, Zustand, TanStack Query & nuqs

This guide explains how the project is configured with these libraries for
SSR-based filtering in Next.js App Router.

## 📦 Dependencies

All dependencies are already installed in `package.json`:

```json
{
  "dependencies": {
    "@tanstack/react-query": "^5.95.2", // Server state management
    "nuqs": "^2.8.9", // URL state management
    "zustand": "^5.0.12", // Client state management
    "clsx": "^2.1.1", // Class name utilities
    "tailwind-merge": "^3.5.0" // Tailwind class merging
  }
}
```

## 🎨 shadcn/ui Configuration

### components.json

Located at project root, configures shadcn/ui for the project:

```json
{
  "style": "new-york",
  "rsc": true, // React Server Components enabled
  "tsx": true, // TypeScript
  "tailwind.cssVariables": true, // CSS variables for theming
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui"
  }
}
```

### Utility Function (lib/utils/cn.ts)

The `cn()` utility combines `clsx` and `tailwind-merge`:

```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

## 🔄 TanStack Query Setup

### Provider Configuration (components/providers.tsx)

```typescript
'use client';

import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,      // Data fresh for 1 minute
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
        gcTime: 5 * 60 * 1000,     // Cache for 5 minutes
      },
    },
  });
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <NuqsAdapter>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </NuqsAdapter>
  );
}
```

### Query Hooks (hooks/use-characters.ts)

```typescript
import { useQuery } from '@tanstack/react-query';

const characterKeys = {
  all: ['characters'] as const,
  list: (filters: CharacterFilters) => ['characters', 'list', filters],
  detail: (id: number) => ['characters', 'detail', id],
};

export function useCharacters(filters: CharacterFilters) {
  return useQuery({
    queryKey: characterKeys.list(filters),
    queryFn: () => fetchCharacters(filters),
    staleTime: 60 * 1000,
    placeholderData: (previousData) => previousData, // Keep previous data
  });
}
```

### SSR Hydration (lib/ssr/index.ts)

```typescript
import { dehydrate, QueryClient } from '@tanstack/react-query';

export async function prefetchCharacters(
  queryClient: QueryClient,
  filters: CharacterFilters
): Promise<void> {
  await queryClient.prefetchQuery({
    queryKey: characterKeys.list(filters),
    queryFn: () => fetchCharacters(filters),
    staleTime: 60 * 1000,
  });
}

export async function getDehydratedState(queryClient: QueryClient) {
  return dehydrate(queryClient);
}
```

## 🔗 nuqs Setup (URL State)

### Hook (hooks/use-character-filters.ts)

```typescript
'use client';

import { parseAsInteger, parseAsStringEnum, useQueryStates } from 'nuqs';

const statusValues = ['all', 'alive', 'dead', 'unknown'] as const;
const genderValues = [
  'all',
  'female',
  'male',
  'genderless',
  'unknown',
] as const;

export function useCharacterFilters() {
  const [filters, setFilters] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      status: parseAsStringEnum([...statusValues]).withDefault('all'),
      gender: parseAsStringEnum([...genderValues]).withDefault('all'),
    },
    {
      shallow: false, // ← KEY: Triggers server navigation
      scroll: true, // Scroll to top on change
    }
  );

  // Returns filters, setters, and API-ready format
  return {
    filters: { page, status, gender },
    apiFilters: {
      /* converts 'all' to null */
    },
    setPage,
    setStatus,
    setGender,
    resetFilters,
    hasActiveFilters,
  };
}
```

### Why `shallow: false`?

- **`shallow: true`** (default): Only updates URL client-side, no server fetch
- **`shallow: false`**: Triggers Next.js navigation, re-renders page on server

For SSR-based filtering, we need `shallow: false` to get fresh data from the
server.

## 🐻 Zustand Setup

### Store with Devtools (stores/filter-store.ts)

```typescript
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface FilterState {
  isFiltersOpen: boolean;
  selectedCharacterId: number | null;
  viewMode: 'grid' | 'list';

  setFiltersOpen: (open: boolean) => void;
  toggleFilters: () => void;
  setSelectedCharacterId: (id: number | null) => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  resetUI: () => void;
}

export const useFilterStore = create<FilterState>()(
  devtools(
    (set) => ({
      isFiltersOpen: false,
      selectedCharacterId: null,
      viewMode: 'grid',

      setFiltersOpen: (open) => set({ isFiltersOpen: open }),
      toggleFilters: () =>
        set((state) => ({ isFiltersOpen: !state.isFiltersOpen })),
      setSelectedCharacterId: (id) => set({ selectedCharacterId: id }),
      setViewMode: (mode) => set({ viewMode: mode }),
      resetUI: () =>
        set({
          isFiltersOpen: false,
          selectedCharacterId: null,
          viewMode: 'grid',
        }),
    }),
    {
      name: 'FilterStore',
      enabled: process.env.NODE_ENV === 'development',
    }
  )
);

// Selectors for performance
export const useIsFiltersOpen = () =>
  useFilterStore((state) => state.isFiltersOpen);
export const useViewMode = () => useFilterStore((state) => state.viewMode);
```

## 🏗️ Usage in Components

### Server Component (app/page.tsx)

```typescript
import { fetchCharacters } from '@/lib/api';
import { CharacterList } from '@/components/character-list';

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;

  // Parse filters from URL (server-side)
  const filters: CharacterFilters = {
    page: Math.max(1, parseInt(params.page || '1', 10)),
    status: ['alive', 'dead', 'unknown'].includes(params.status)
      ? params.status
      : null,
    gender: ['female', 'male', 'genderless', 'unknown'].includes(params.gender)
      ? params.gender
      : null,
  };

  // Fetch data on server
  const data = await fetchCharacters(filters);

  return (
    <CharacterList
      characters={data.results}
      totalPages={data.info.pages}
      currentPage={filters.page}
      totalCount={data.info.count}
    />
  );
}
```

### Client Component Filter Bar

```typescript
'use client';

import { useCharacterFilters } from '@/hooks/use-character-filters';

export function FilterBar() {
  const { filters, setStatus, setGender, resetFilters, hasActiveFilters } = useCharacterFilters();

  return (
    <div>
      <select
        value={filters.status}
        onChange={(e) => setStatus(e.target.value as StatusValue)}
      >
        <option value="all">All Statuses</option>
        <option value="alive">Alive</option>
        <option value="dead">Dead</option>
        <option value="unknown">Unknown</option>
      </select>

      {hasActiveFilters && (
        <button onClick={resetFilters}>Reset</button>
      )}
    </div>
  );
}
```

## 🔑 Key Architecture Decisions

1. **URL State (nuqs)**: Page, status, gender filters
   - Shareable URLs
   - Browser back/forward support
   - SSR-compatible with `shallow: false`

2. **Server State (TanStack Query)**: API data
   - Client-side caching
   - Background refetching
   - Optimistic updates ready

3. **Client State (Zustand)**: UI-only state
   - Filter panel open/close
   - Selected items
   - View mode preferences

## 🧪 Testing the Setup

```bash
# Development
npm run dev

# Build
npm run build

# Lint
npm run lint
```

## 📚 Best Practices

1. **Always use 'use client'** for hooks (nuqs, TanStack Query, Zustand)
2. **Keep Server Components pure** - fetch data, pass to client components
3. **Use shallow: false** for filters that need server data
4. **Leverage TypeScript** - strict types everywhere, no `any`
5. **Use query keys** consistently for cache management
6. **Clean up Zustand** with reset functions and devtools

## 🔗 Links

- [shadcn/ui](https://ui.shadcn.com)
- [TanStack Query](https://tanstack.com/query)
- [nuqs](https://nuqs.47ng.com)
- [Zustand](https://docs.pmnd.rs/zustand)
