# URL-Controlled Pagination

Pagination is fully integrated with URL query parameters using nuqs, triggering
server-side rendering on every page change.

## How It Works

### URL Integration

```
Page 1:  /
Page 2:  /?page=2
Page 3:  /?page=3&status=alive
Page 4:  /?page=4&status=alive&gender=female
```

### State Management

The `useCharacterFilters` hook manages pagination state via nuqs:

```typescript
const { filters, setPage } = useCharacterFilters();

// filters.page contains current page from URL
// setPage(2) updates URL to /?page=2 and triggers SSR
```

### Key Configuration

```typescript
useQueryStates(
  {
    page: parseAsInteger.withDefault(1),
    status: parseAsStringEnum(...),
    gender: parseAsStringEnum(...),
  },
  {
    shallow: false,  // ← Triggers server navigation
    scroll: true,    // Scrolls to top on change
  }
);
```

## Data Flow

```
User clicks page 3
       ↓
Pagination calls onPageChange(3)
       ↓
setPage(3) updates URL: /?page=3&status=alive
       ↓
shallow: false triggers Next.js navigation
       ↓
Server renders page with page=3
       ↓
fetchCharacters({ page: 3, status: 'alive' })
       ↓
Fresh data displayed
```

## Components

### Pagination

Full pagination with first/last/previous/next buttons and page numbers.

```tsx
import { Pagination } from '@/components/ui/pagination';

<Pagination
  currentPage={currentPage}
  totalPages={totalPages}
  onPageChange={setPage} // From useCharacterFilters
  maxVisible={5}
/>;
```

### CompactPagination

Mobile-friendly compact version.

```tsx
import { CompactPagination } from '@/components/ui/pagination';

<CompactPagination
  currentPage={currentPage}
  totalPages={totalPages}
  onPageChange={setPage}
/>;
```

## Behavior

### Page Changes

- **Preserves filters**: Status and gender are kept when changing pages
- **Updates URL**: Page number added to query params
- **Triggers SSR**: `shallow: false` ensures server re-render
- **Scrolls to top**: User sees fresh results

### Filter Changes

- **Resets page**: Changing status/gender resets to page 1
- **Updates URL**: All params updated together
- **Triggers SSR**: Full page reload with new filters

## Examples

### Basic Usage

```tsx
const { filters, setPage } = useCharacterFilters();

<Pagination
  currentPage={filters.page}
  totalPages={data.info.pages}
  onPageChange={setPage}
/>;
```

### With Character List

```tsx
<CharacterList
  characters={data.results}
  totalPages={data.info.pages}
  currentPage={filters.page}
  totalCount={data.info.count}
/>
```

### URL State Preview

Shows current URL with active params:

```tsx
import { UrlStatePreview } from '@/features/characters/components/url-state-preview';

<UrlStatePreview />;
// Shows: /?page=2&status=alive&gender=female
```

## Accessibility

- `role="navigation"` and `aria-label="Pagination"`
- `aria-current="page"` on active page
- `aria-label` on all navigation buttons
- Keyboard navigable

## Responsive Design

- Desktop: Full pagination with page numbers
- Mobile: Compact pagination (Prev/Next only)
- Both versions update URL and trigger SSR
