# Architecture Overview

## State Management Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         STATE LAYERS                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  URL STATE (nuqs)                                                   │
│  ├── page: number                                                   │
│  ├── status: 'alive' | 'dead' | 'unknown' | 'all'                  │
│  └── gender: 'female' | 'male' | 'genderless' | 'unknown' | 'all'  │
│                                                                      │
│  Purpose: Shareable URLs, SSR triggers, browser history             │
│  Setting: shallow: false (triggers server navigation)               │
│                                                                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  SERVER STATE (TanStack Query)                                      │
│  ├── characters: CharactersResponse                                 │
│  └── character: Character                                           │
│                                                                      │
│  Purpose: API caching, background updates, optimistic UI            │
│  Query Keys: ['characters', 'list', filters]                        │
│              ['characters', 'detail', id]                           │
│                                                                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  CLIENT STATE (Zustand)                                             │
│  ├── isFiltersOpen: boolean                                         │
│  ├── selectedCharacterId: number | null                             │
│  └── viewMode: 'grid' | 'list'                                      │
│                                                                      │
│  Purpose: UI-only state, ephemeral, not shareable                   │
│  Devtools: Enabled in development                                   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW                                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  User Action                                                          │
│      │                                                                │
│      ▼                                                                │
│  ┌─────────────────┐                                                 │
│  │  Filter Button  │                                                 │
│  │  (Client Comp)  │                                                 │
│  └────────┬────────┘                                                 │
│           │ useCharacterFilters()                                     │
│           │ setStatus('alive')                                        │
│           ▼                                                           │
│  ┌─────────────────┐                                                 │
│  │  nuqs           │                                                 │
│  │  shallow: false │                                                 │
│  └────────┬────────┘                                                 │
│           │ Updates URL, triggers navigation                         │
│           ▼                                                           │
│  ┌─────────────────┐                                                 │
│  │  Next.js Router │                                                 │
│  │  (Server Side)  │                                                 │
│  └────────┬────────┘                                                 │
│           │ Renders page.tsx                                          │
│           ▼                                                           │
│  ┌─────────────────┐                                                 │
│  │  Page Component │                                                 │
│  │  (Server Comp)  │                                                 │
│  └────────┬────────┘                                                 │
│           │ fetchCharacters(filters)                                  │
│           ▼                                                           │
│  ┌─────────────────┐                                                 │
│  │  Rick & Morty   │                                                 │
│  │  API            │                                                 │
│  └─────────────────┘                                                 │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
app/layout.tsx (Server)
└── Providers (Client Wrapper)
    ├── NuqsAdapter
    └── QueryClientProvider
        └── app/page.tsx (Server)
            ├── Header (Server)
            ├── FilterBar (Client)
            │   └── useCharacterFilters()
            │   └── useFilterStore() (for UI state)
            └── Suspense
                └── CharacterList (Client)
                    ├── useCharacters() (TanStack Query)
                    └── CharacterCard[]
                        └── Image (Next.js optimized)
```

## File Structure

```
rick-and-morty-app/
│
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Main page (Server Component)
│   ├── layout.tsx                # Root layout with Providers
│   ├── error.tsx                 # Error boundary
│   ├── not-found.tsx             # 404 page
│   └── globals.css               # Tailwind + CSS variables
│
├── components/                   # React components
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── select.tsx
│   │   ├── skeleton.tsx
│   │   └── pagination.tsx
│   ├── character-card.tsx
│   ├── character-list.tsx
│   ├── character-skeleton.tsx
│   ├── filter-bar.tsx
│   └── providers.tsx             # All providers wrapper
│
├── hooks/                        # Custom React hooks
│   ├── use-character-filters.ts  # nuqs URL state
│   └── use-characters.ts         # TanStack Query hooks
│
├── stores/                       # Zustand stores
│   └── filter-store.ts           # Client UI state
│
├── lib/                          # Utilities & API
│   ├── api/                      # API layer
│   │   ├── client.ts             # API client setup
│   │   ├── characters.ts         # Character endpoints
│   │   └── index.ts              # Exports
│   ├── types/                    # TypeScript definitions
│   │   ├── character.ts          # Character types
│   │   └── index.ts              # Exports
│   ├── utils/                    # Utilities
│   │   ├── cn.ts                 # tailwind-merge + clsx
│   │   └── index.ts              # Exports
│   └── ssr/                      # SSR utilities
│       └── index.ts              # Prefetch helpers
│
├── components.json               # shadcn/ui config
├── next.config.ts                # Next.js config
├── tailwind.config.ts            # Tailwind v4 config
├── tsconfig.json                 # TypeScript config
└── eslint.config.mjs             # ESLint config
```

## Key Design Patterns

### 1. Server-First Data Fetching

The main page uses Server Components for initial data fetching:

```typescript
// app/page.tsx
export default async function HomePage({ searchParams }) {
  const filters = parseFilters(await searchParams);
  const data = await fetchCharacters(filters); // Server-side fetch

  return <CharacterList characters={data.results} />;
}
```

**Benefits:**

- No client-side loading state on initial load
- SEO-friendly
- Reduced JavaScript bundle

### 2. URL as Source of Truth

Filters are stored in the URL, not component state:

```typescript
const { filters, setStatus } = useCharacterFilters();
// URL: /?status=alive&gender=female&page=2
```

**Benefits:**

- Shareable URLs
- Browser back/forward works
- SSR-compatible

### 3. Optimistic UI with TanStack Query

Client-side caching for instant feedback:

```typescript
const { data, isLoading } = useCharacters(filters);
// Shows cached data immediately while fetching fresh data
```

### 4. Separation of Concerns

| Concern      | Library        | Storage          |
| ------------ | -------------- | ---------------- |
| URL State    | nuqs           | URL Query String |
| Server State | TanStack Query | Memory + Cache   |
| Client State | Zustand        | Memory           |

## SSR Strategy

The app uses a hybrid SSR approach:

1. **Initial Load**: Server fetches data based on URL params
2. **Filter Changes**: Client updates URL → Server re-renders page
3. **Background Updates**: TanStack Query refetches stale data

```
Initial Request:
  Browser → Next.js → fetchCharacters() → API → HTML

Filter Change:
  User → setStatus() → URL Update → Next.js Navigation → Server Fetch → HTML

Background Refetch:
  TanStack Query → fetchCharacters() → API → Update Cache
```

## Type Safety

All code is strictly typed with no `any`:

```typescript
// All functions have explicit return types
export async function fetchCharacters(
  filters: CharacterFilters
): Promise<CharactersResponse> {
  // ...
}

// All hooks are typed
export function useCharacterFilters(): {
  filters: FilterState;
  apiFilters: ApiFilters;
  setPage: (page: number) => void;
  // ...
};
```

## Performance Optimizations

1. **Image Optimization**: Next.js Image component with lazy loading
2. **Code Splitting**: Automatic by Next.js
3. **Data Caching**: TanStack Query stale-while-revalidate
4. **URL State**: nuqs with proper serialization
5. **Component Memoization**: Selectors in Zustand store

## Testing Strategy

```bash
# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Build
npm run build

# Development with hot reload
npm run dev
```
