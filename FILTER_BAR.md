# Filter Bar Component

A modern filter bar using shadcn/ui Select components (built on Radix UI) with
nuqs for URL state management.

## Features

- ✅ **Modern UI** - Radix UI Select with animations and accessibility
- ✅ **URL Controlled** - Filter state synced to URL via nuqs
- ✅ **Server Re-render** - `shallow: false` triggers fresh server render on
  change
- ✅ **Type Safe** - Full TypeScript with strict types
- ✅ **Accessible** - ARIA compliant with keyboard navigation
- ✅ **Responsive** - Works on mobile and desktop

## How It Works

### URL State Management

The filter bar uses **nuqs** with `shallow: false` to sync filter state with the
URL:

```typescript
const [filters, setFilters] = useQueryStates(
  {
    page: parseAsInteger.withDefault(1),
    status: parseAsStringEnum<StatusValue>([...statusValues]).withDefault(
      'all'
    ),
    gender: parseAsStringEnum<GenderValue>([...genderValues]).withDefault(
      'all'
    ),
  },
  {
    shallow: false, // ← Triggers server navigation
    scroll: true, // Scrolls to top on change
  }
);
```

When a user changes a filter:

1. nuqs updates the URL query params
2. `shallow: false` causes Next.js to navigate to the new URL
3. Server re-renders the page with new filters
4. Fresh data is fetched server-side
5. Suspense shows loading state during transition

### Data Flow

```
User selects filter
       ↓
FilterBar calls setStatus('alive')
       ↓
nuqs updates URL: /?status=alive&page=1
       ↓
Next.js navigates (shallow: false)
       ↓
Server renders page with new params
       ↓
fetchCharacters({ status: 'alive' }) called
       ↓
Fresh data rendered with Suspense
```

## Components

### FilterBar

Main filter bar with status and gender selects.

```tsx
import { FilterBar } from '@/features/characters/components/filter-bar';

function Page() {
  return <FilterBar />;
}
```

### FilterBarCompact

Compact version for mobile or tight spaces.

```tsx
import { FilterBarCompact } from '@/features/characters/components/filter-bar';

function MobilePage() {
  return <FilterBarCompact />;
}
```

### FilterBarSkeleton

Loading skeleton for the filter bar.

```tsx
import { FilterBarSkeleton } from '@/features/characters/components/filter-bar';

function Loading() {
  return <FilterBarSkeleton />;
}
```

## Select Options

### Status Options

| Value     | Label        | Color Indicator |
| --------- | ------------ | --------------- |
| `all`     | All Statuses | -               |
| `alive`   | Alive        | 🟢 Green        |
| `dead`    | Dead         | 🔴 Red          |
| `unknown` | Unknown      | ⚪ Gray         |

### Gender Options

| Value        | Label       |
| ------------ | ----------- |
| `all`        | All Genders |
| `female`     | Female      |
| `male`       | Male        |
| `genderless` | Genderless  |
| `unknown`    | Unknown     |

## Hook: useCharacterFilters

```typescript
const {
  filters, // { page, status, gender }
  apiFilters, // { page, status, gender } with 'all' → null
  setPage, // (page: number) => void
  setStatus, // (status: StatusValue) => void
  setGender, // (gender: GenderValue) => void
  resetFilters, // () => void
  hasActiveFilters, // boolean
} = useCharacterFilters();
```

## Type Definitions

```typescript
type StatusValue = 'all' | 'alive' | 'dead' | 'unknown';
type GenderValue = 'all' | 'female' | 'male' | 'genderless' | 'unknown';

interface FilterState {
  page: number;
  status: StatusValue;
  gender: GenderValue;
}
```

## Styling

The component uses:

- **Tailwind CSS** for styling
- **Radix UI Select** for accessibility and behavior
- **CSS animations** for smooth transitions
- **shadcn/ui design system** for consistency

### Customization

You can customize the filter bar by modifying:

1. **Options** - Edit `STATUS_OPTIONS` or `GENDER_OPTIONS` arrays
2. **Styling** - Modify Tailwind classes in the component
3. **Behavior** - Adjust nuqs options in `useCharacterFilters`

## Examples

### Basic Usage

```tsx
import { FilterBar } from '@/features/characters/components/filter-bar';

export default function Page() {
  return (
    <div>
      <h1>Characters</h1>
      <FilterBar />
      {/* Character list */}
    </div>
  );
}
```

### With Loading State

```tsx
import { Suspense } from 'react';

import {
  FilterBar,
  FilterBarSkeleton,
} from '@/features/characters/components/filter-bar';

export default function Page() {
  return (
    <div>
      <Suspense fallback={<FilterBarSkeleton />}>
        <FilterBar />
      </Suspense>
    </div>
  );
}
```

### Compact Mode (Mobile)

```tsx
import { FilterBarCompact } from '@/features/characters/components/filter-bar';

export default function MobilePage() {
  return (
    <div className="p-4">
      <FilterBarCompact />
    </div>
  );
}
```

## Accessibility

- ✅ Full keyboard navigation (Tab, Enter, Space, Arrow keys)
- ✅ ARIA labels and roles
- ✅ Focus management
- ✅ Screen reader support
- ✅ High contrast mode support

## Browser Support

- Chrome 88+
- Firefox 78+
- Safari 14+
- Edge 88+

## Dependencies

- `@radix-ui/react-select` - Accessible select primitive
- `nuqs` - URL query state management
- `lucide-react` - Icons
- `tailwindcss` - Styling
