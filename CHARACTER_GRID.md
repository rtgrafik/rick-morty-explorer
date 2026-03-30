# Character Grid

A responsive, polished character grid built with shadcn/ui Card components.

## Features

- ✅ **Responsive Grid** - 1/2/3/4 column layout based on screen size
- ✅ **Modern Cards** - shadcn/ui Card with hover effects
- ✅ **Image Optimization** - Next.js Image with lazy loading
- ✅ **Status Indicators** - Color-coded status badges
- ✅ **Clean Spacing** - Consistent padding and gaps
- ✅ **Loading States** - Skeleton loaders match card layout
- ✅ **Empty States** - Polished empty state UI

## Responsive Breakpoints

| Screen Size     | Columns | Gap  |
| --------------- | ------- | ---- |
| Mobile (<640px) | 1       | 16px |
| sm (640px+)     | 2       | 16px |
| lg (1024px+)    | 3       | 16px |
| xl (1280px+)    | 4       | 16px |

## Character Card

### Features

- **4:3 Aspect Ratio Image** - Consistent image sizing
- **Status Indicator** - Green/Red/Gray dot overlay
- **ID Badge** - Character ID in top-right corner
- **Hover Effects** - Scale and shadow on hover
- **Truncated Text** - Long names/locations truncate with ellipsis
- **Priority Loading** - First 4 images load eagerly

### Card Structure

```
┌─────────────────────────────┐
│  🟢 Alive        #1         │  ← Status dot + ID badge
│                             │
│         [Image]             │  ← 4:3 aspect ratio
│                             │
├─────────────────────────────┤
│ Rick Sanchez                │  ← Name (truncated)
│ 🧬 Human                    │  ← Species
├─────────────────────────────┤
│ [Alive] [Male]              │  ← Status/Gender badges
│                             │
│ 📍 Earth (C-137)            │  ← Location
│ ❤️ Earth (C-137)            │  ← Origin
└─────────────────────────────┘
```

### Usage

```tsx
import { CharacterCard } from '@/features/characters/components/character-card';

<CharacterCard
  character={character}
  priority={true} // Load image immediately
/>;
```

### Props

| Prop        | Type        | Default  | Description           |
| ----------- | ----------- | -------- | --------------------- |
| `character` | `Character` | required | Character data object |
| `priority`  | `boolean`   | `false`  | Load image eagerly    |

## Character List

### Grid Layout

```tsx
import { CharacterList } from '@/features/characters/components/character-list';

<CharacterList
  characters={data.results}
  totalPages={data.info.pages}
  currentPage={filters.page}
  totalCount={data.info.count}
/>;
```

### Features

- **Responsive Grid** - Adapts to screen size
- **Pagination** - Shows page navigation when needed
- **Results Summary** - Shows count and current page
- **Empty State** - Displays when no characters match filters

## Skeleton Loaders

### Character List Skeleton

```tsx
import { CharacterListSkeleton } from '@/features/characters/components/character-skeleton';

<CharacterListSkeleton count={8} showHeader />;
```

Matches the exact layout of loaded cards for smooth transitions.

### Grid Skeleton

```tsx
import { CharacterGridSkeleton } from '@/features/characters/components/character-skeleton';

<CharacterGridSkeleton count={4} />;
```

## Empty States

### Character Empty

```tsx
import { CharacterEmpty } from '@/features/characters/components/character-empty';

<CharacterEmpty hasFilters={true} />;
```

Shows when:

- No characters match current filters
- API returns empty results

### Search Empty

```tsx
import { CharacterSearchEmpty } from '@/features/characters/components/character-empty';

<CharacterSearchEmpty searchTerm="rick" />;
```

## Styling

### Card Hover Effect

```css
.card {
  transition:
    transform 0.3s,
    box-shadow 0.3s;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);
}
```

### Image Scale on Hover

```css
.image {
  transition: transform 0.5s;
}

.card:hover .image {
  transform: scale(1.05);
}
```

## Accessibility

- ✅ Semantic HTML with `role="list"` and `role="listitem"`
- ✅ Alt text on all images
- ✅ Title attributes for truncated text
- ✅ Keyboard navigable
- ✅ Screen reader friendly

## Examples

### Basic Grid

```tsx
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
  {characters.map((character) => (
    <CharacterCard key={character.id} character={character} />
  ))}
</div>
```

### With Loading State

```tsx
{
  isLoading ? (
    <CharacterGridSkeleton count={8} />
  ) : (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {characters.map((character, index) => (
        <CharacterCard
          key={character.id}
          character={character}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
```

### Compact View (List)

```tsx
import { CharacterCardCompact } from '@/features/characters/components/character-card';

<div className="space-y-3">
  {characters.map((character) => (
    <CharacterCardCompact key={character.id} character={character} />
  ))}
</div>;
```

## Dependencies

- `next/image` - Image optimization
- `@/components/ui/card` - shadcn/ui Card
- `@/components/ui/badge` - shadcn/ui Badge
- `@/components/ui/skeleton` - shadcn/ui Skeleton
- `lucide-react` - Icons
