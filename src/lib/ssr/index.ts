/**
 * SSR Utilities for TanStack Query Hydration
 *
 * These utilities enable proper SSR with TanStack Query:
 * - Prefetch data on the server
 * - Dehydrate state for client hydration
 * - Rehydrate on the client without useEffect fetching
 *
 * @example
 * ```tsx
 * // app/page.tsx (Server Component)
 * import { prefetchCharacters, getDehydratedState, HydrationBoundary } from '@/lib/ssr';
 *
 * export default async function Page({ searchParams }) {
 *   const queryClient = createServerQueryClient();
 *   const filters = parseFilters(searchParams);
 *
 *   // Prefetch on server
 *   await prefetchCharacters(queryClient, filters);
 *
 *   // Dehydrate for client
 *   const dehydratedState = dehydrate(queryClient);
 *
 *   return (
 *     <HydrationBoundary state={dehydratedState}>
 *       <CharacterListClient filters={filters} />
 *     </HydrationBoundary>
 *   );
 * }
 * ```
 */
import { dehydrate, type DehydratedState, QueryClient } from '@tanstack/react-query';

import { fetchCharacterById, fetchCharacters } from '@/features/characters/api';
import { characterKeys } from '@/features/characters/keys';
import type { CharacterFilters } from '@/features/characters/types';

// Re-export HydrationBoundary for convenience
export {
  HydrationBoundary,
  dehydrate,
  QueryClient,
  type DehydratedState,
} from '@tanstack/react-query';

// ============================================
// Server-Side Prefetching
// ============================================

/**
 * Prefetch characters for SSR
 * Call this in your Server Component before rendering
 *
 * @param queryClient - QueryClient instance (create new for each request)
 * @param filters - Character filters (page, status, gender)
 *
 * @example
 * ```tsx
 * const queryClient = createServerQueryClient();
 * await prefetchCharacters(queryClient, { page: 1, status: null, gender: null });
 * ```
 */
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

/**
 * Prefetch a single character for SSR
 *
 * @param queryClient - QueryClient instance
 * @param id - Character ID
 */
export async function prefetchCharacter(queryClient: QueryClient, id: number): Promise<void> {
  await queryClient.prefetchQuery({
    queryKey: characterKeys.detail(id),
    queryFn: () => fetchCharacterById(id),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Prefetch multiple character pages for SSR
 * Useful for prefetching adjacent pages for instant navigation
 *
 * @param queryClient - QueryClient instance
 * @param filters - Base filters (without page)
 * @param pages - Array of page numbers to prefetch
 *
 * @example
 * ```tsx
 * // Prefetch pages 1, 2, and 3
 * await prefetchCharacterPages(queryClient, filters, [1, 2, 3]);
 * ```
 */
export async function prefetchCharacterPages(
  queryClient: QueryClient,
  filters: Omit<CharacterFilters, 'page'>,
  pages: number[]
): Promise<void> {
  const promises = pages.map((page) =>
    queryClient.prefetchQuery({
      queryKey: characterKeys.list({ ...filters, page }),
      queryFn: () => fetchCharacters({ ...filters, page }),
      staleTime: 60 * 1000,
    })
  );

  await Promise.all(promises);
}

/**
 * Prefetch adjacent pages for pagination
 * Prefetches previous and next pages relative to current
 *
 * @param queryClient - QueryClient instance
 * @param currentFilters - Current filters with page
 * @param totalPages - Total available pages
 */
export async function prefetchAdjacentPages(
  queryClient: QueryClient,
  currentFilters: CharacterFilters,
  totalPages: number
): Promise<void> {
  const { page } = currentFilters;
  const pagesToFetch: number[] = [];

  // Prefetch previous page if not on first page
  if (page > 1) {
    pagesToFetch.push(page - 1);
  }

  // Prefetch next page if not on last page
  if (page < totalPages) {
    pagesToFetch.push(page + 1);
  }

  await prefetchCharacterPages(queryClient, currentFilters, pagesToFetch);
}

// ============================================
// QueryClient Factory
// ============================================

/**
 * Create a QueryClient configured for server-side use
 *
 * IMPORTANT: Create a new instance for each request to avoid
 * sharing state between users/requests.
 *
 * @example
 * ```tsx
 * // In Server Component
 * const queryClient = createServerQueryClient();
 * ```
 */
export function createServerQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Don't retry on server (fail fast)
        retry: false,

        // Data is fresh during SSR
        staleTime: 60 * 1000,

        // Keep in cache for 5 minutes
        gcTime: 5 * 60 * 1000,

        // No window focus on server
        refetchOnWindowFocus: false,

        // No reconnect on server
        refetchOnReconnect: false,
      },
    },
  });
}

// ============================================
// Dehydration Helpers
// ============================================

/**
 * Create dehydrated state for client hydration
 *
 * @param queryClient - QueryClient with prefetched data
 * @returns Dehydrated state to pass to HydrationBoundary
 *
 * @example
 * ```tsx
 * const dehydratedState = dehydrate(queryClient);
 *
 * return (
 *   <HydrationBoundary state={dehydratedState}>
 *     <Component />
 *   </HydrationBoundary>
 * );
 * ```
 */
export function getDehydratedState(queryClient: QueryClient): DehydratedState {
  return dehydrate(queryClient);
}

/**
 * Utility to prefetch and dehydrate in one call
 *
 * @example
 * ```tsx
 * const { dehydratedState } = await prefetchAndDehydrate(
 *   (qc) => prefetchCharacters(qc, filters)
 * );
 * ```
 */
export async function prefetchAndDehydrate(
  prefetchFn: (queryClient: QueryClient) => Promise<void>
): Promise<{ dehydratedState: DehydratedState }> {
  const queryClient = createServerQueryClient();
  await prefetchFn(queryClient);
  const dehydratedState = dehydrate(queryClient);
  return { dehydratedState };
}
