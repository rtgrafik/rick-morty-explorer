# Rick and Morty Explorer

A production-grade Next.js App Router application for browsing Rick and Morty
characters with advanced filtering capabilities.

## Features

- 🔍 **SSR Character Listing** - Server-side rendered character grid with
  pagination
- 🎛️ **URL-Driven Filters** - Status and gender filters synced to URL with nuqs
- ⚡ **Instant Navigation** - Shallow URL updates trigger server re-fetching
- 🎨 **Modern UI** - Built with Tailwind CSS and shadcn/ui components
- 📱 **Responsive Design** - Mobile-first responsive layout
- 🔒 **Strict Type Safety** - Full TypeScript with zero `any` usage
- 🧹 **ESLint** - Strict linting rules for code quality

## Tech Stack

- **Framework**: Next.js 16.2.1 (App Router)
- **Language**: TypeScript 5 (strict mode)
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui style components
- **State Management**:
  - URL State: nuqs (with `shallow: false`)
  - Client State: Zustand
- **Data Fetching**: Native fetch with TanStack Query support ready
- **API**: [The Rick and Morty API](https://rickandmortyapi.com)

## Project Structure

```
app/
├── page.tsx           # Main page with SSR character listing
├── layout.tsx         # Root layout with providers
├── error.tsx          # Error boundary
├── not-found.tsx      # 404 page
├── globals.css        # Global styles

components/
├── ui/                # shadcn/ui style components
│   ├── button.tsx
│   ├── card.tsx
│   ├── badge.tsx
│   ├── select.tsx
│   ├── skeleton.tsx
│   └── pagination.tsx
├── character-card.tsx
├── character-list.tsx
├── character-skeleton.tsx
├── filter-bar.tsx
├── error-boundary.tsx
└── providers.tsx

lib/
├── api/
│   ├── client.ts      # Typed API client
│   ├── characters.ts  # Character API functions
│   └── index.ts
├── types/
│   ├── character.ts   # Type definitions
│   └── index.ts
└── utils/
    ├── cn.ts          # Tailwind class merger
    └── index.ts

hooks/
└── use-character-filters.ts  # URL-driven filter hook

stores/
└── filter-store.ts    # Client-side UI state (Zustand)
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run ESLint
npm run lint
```

### Environment Variables

No environment variables are required as the app uses the public Rick and Morty
API.

## Key Implementation Details

### URL-Driven Filters with nuqs

Filters are synchronized with URL query parameters using nuqs with
`shallow: false`, which means:

- Filter changes trigger server-side navigation
- Full page re-renders with fresh data from the server
- Shareable URLs with filter state preserved
- Back/forward browser navigation works correctly

```typescript
const [filters, setFilters] = useQueryStates(
  {
    page: parseAsInteger.withDefault(1),
    status: parseAsStringEnum(['all', 'alive', 'dead', 'unknown']).withDefault(
      'all'
    ),
    gender: parseAsStringEnum([
      'all',
      'female',
      'male',
      'genderless',
      'unknown',
    ]).withDefault('all'),
  },
  {
    shallow: false, // Trigger server navigation
    scroll: true, // Scroll to top on change
  }
);
```

### Server-Side Rendering

The main page uses Next.js App Router's built-in SSR:

```typescript
export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const data = await fetchCharacters(filters);

  return <CharacterList characters={data.results} ... />;
}
```

### Strict Type Safety

- No `any` types allowed (enforced by ESLint)
- Strict TypeScript configuration
- Explicit return types on functions
- Proper null/undefined handling

## API Layer

The typed API layer provides type-safe access to the Rick and Morty API:

```typescript
// Fetch characters with filters
const characters = await fetchCharacters({
  page: 1,
  status: 'alive',
  gender: 'female',
});

// Fetch single character
const character = await fetchCharacterById(1);
```

## License

MIT

## Live Demo

[View Live Demo](https://rick-morty-explorer-nu.vercel.app/tr)