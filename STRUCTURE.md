# Project Structure

The project follows a scalable **feature-based architecture** with all code
organized under `src/`.

## Directory Layout

```
src/
├── app/                    # Next.js App Router
│   ├── error.tsx          # Error boundary
│   ├── favicon.ico        # Site favicon
│   ├── globals.css        # Global styles & CSS variables
│   ├── layout.tsx         # Root layout with providers
│   ├── not-found.tsx      # 404 page
│   └── page.tsx           # Main page (Server Component)
│
├── components/             # Shared UI components
│   ├── ui/                # shadcn/ui components
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── index.ts
│   │   ├── pagination.tsx
│   │   ├── select.tsx
│   │   └── skeleton.tsx
│   ├── error-boundary.tsx
│   ├── index.ts
│   └── providers.tsx      # App providers (nuqs, TanStack Query)
│
├── features/               # Feature-based modules
│   └── characters/        # Characters feature
│       ├── api/           # API layer
│       │   ├── characters.ts
│       │   └── index.ts
│       ├── components/    # Feature components
│       │   ├── character-card.tsx
│       │   ├── character-list.tsx
│       │   ├── character-skeleton.tsx
│       │   ├── filter-bar.tsx
│       │   └── index.ts
│       ├── hooks/         # Feature hooks
│       │   ├── index.ts
│       │   ├── use-character-filters.ts  # nuqs URL state
│       │   └── use-characters.ts         # TanStack Query
│       ├── types/         # Feature types
│       │   ├── character.ts
│       │   └── index.ts
│       └── index.ts       # Feature exports
│
├── lib/                    # Shared utilities
│   ├── api/               # API client
│   │   ├── client.ts
│   │   └── index.ts
│   ├── ssr/               # SSR utilities
│   │   └── index.ts
│   ├── utils/             # Utilities
│   │   ├── cn.ts          # tailwind-merge + clsx
│   │   └── index.ts
│   └── index.ts           # Lib exports
│
└── stores/                 # Zustand stores
    ├── filter-store.ts    # Filter UI state
    └── index.ts
```

## Import Patterns

### From Features

```typescript
// Import from characters feature
import { CharacterCard, CharacterList } from '@/features/characters';
import { useCharacters, useCharacterFilters } from '@/features/characters/hooks';
import { fetchCharacters } from '@/features/characters/api';
import type { Character, CharacterFilters } from '@/features/characters/types';

// Or use the main feature export
import {
  CharacterCard,
  useCharacters,
  fetchCharacters,
  type Character
} from '@/features/characters';
```

### From Components

```typescript
// UI components
import { CharacterError, Providers } from '@/components';
import { Badge, Button, Card } from '@/components/ui';
```

### From Lib

```typescript
// Utilities
import { apiClient } from '@/lib/api';
import { prefetchCharacters } from '@/lib/ssr';
import { cn } from '@/lib/utils';
```

### From Stores

```typescript
import { useFilterStore, useIsFiltersOpen } from '@/stores';
```

## Feature Architecture Benefits

1. **Co-location**: Related code (API, components, hooks, types) lives together
2. **Discoverability**: Easy to find feature-related code
3. **Scalability**: New features can be added without touching existing code
4. **Isolation**: Features are self-contained with clear boundaries

## Adding a New Feature

To add a new feature (e.g., `episodes`):

```
src/features/episodes/
├── api/
│   ├── episodes.ts
│   └── index.ts
├── components/
│   ├── episode-card.tsx
│   ├── episode-list.tsx
│   └── index.ts
├── hooks/
│   ├── use-episodes.ts
│   └── index.ts
├── types/
│   ├── episode.ts
│   └── index.ts
└── index.ts
```

Then export from `src/features/episodes/index.ts`:

```typescript
export * from './components';
export * from './hooks';
export * from './api';
export * from './types';
```

## Path Alias Configuration

The `tsconfig.json` is configured with:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

This allows imports like `@/features/characters` instead of relative paths like
`../../../features/characters`.
