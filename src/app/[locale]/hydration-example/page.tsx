/**
 * TanStack Query Hydration Example Page
 *
 * This page demonstrates the full TanStack Query SSR hydration pattern:
 * 1. Server prefetches data with QueryClient
 * 2. Data is dehydrated and sent to client
 * 3. HydrationBoundary wraps client components
 * 4. Client uses useQuery with hydrated initial data
 */
import { Suspense } from 'react';

import { getTranslations } from 'next-intl/server';

import { Header } from '@/components/header';

import { CharacterListSkeleton } from '@/features/characters/components/character-skeleton';
import { FilterBar } from '@/features/characters/components/filter-bar';
import type { CharacterFilters } from '@/features/characters/types';

import {
  createServerQueryClient,
  dehydrate,
  HydrationBoundary,
  prefetchCharacters,
} from '@/lib/ssr';

import { HydratedCharacterList } from './hydrated-character-list';

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    page?: string;
    status?: string;
    gender?: string;
  }>;
}

/**
 * Parse URL search params
 */
function parseSearchParams(params: {
  page?: string;
  status?: string;
  gender?: string;
}): CharacterFilters {
  const page = Math.max(1, parseInt(params.page ?? '1', 10));

  const validStatuses: Array<CharacterFilters['status']> = ['alive', 'dead', 'unknown'];
  const status = validStatuses.includes(params.status as CharacterFilters['status'])
    ? (params.status as CharacterFilters['status'])
    : null;

  const validGenders: Array<CharacterFilters['gender']> = [
    'female',
    'male',
    'genderless',
    'unknown',
  ];
  const gender = validGenders.includes(params.gender as CharacterFilters['gender'])
    ? (params.gender as CharacterFilters['gender'])
    : null;

  return { page, status, gender };
}

/**
 * Hydration Example Page
 */
export default async function HydrationExamplePage({ params, searchParams }: PageProps) {
  await params;
  const sparams = await searchParams;
  const filters = parseSearchParams(sparams);

  // Step 1: Create a new QueryClient for this request
  const queryClient = createServerQueryClient();

  // Step 2: Prefetch data on the server
  await prefetchCharacters(queryClient, filters);

  // Step 3: Dehydrate the cache state
  const dehydratedState = dehydrate(queryClient);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <HydrationExampleContent
          filters={filters}
          dehydratedState={dehydratedState}
        />
      </main>
    </div>
  );
}

async function HydrationExampleContent({
  filters,
  dehydratedState,
}: {
  filters: CharacterFilters;
  dehydratedState: ReturnType<typeof dehydrate>;
}) {
  const t = await getTranslations('hydration');

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Info Box - Dashed Container */}
      <div className="mb-6 rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-5 text-sm dark:border-gray-700/60 dark:bg-card/40">
        <p className="font-semibold text-foreground">{t('title')}</p>
        <ol className="mt-2 list-decimal pl-5 space-y-1 text-muted-foreground">
          <li>{t('steps.0')}</li>
          <li>{t('steps.1')}</li>
          <li>{t('steps.2')}</li>
          <li>{t('steps.3')}</li>
          <li>{t('steps.4')}</li>
        </ol>
      </div>

      <section className="mb-8">
        <FilterBar />
      </section>

      <HydrationBoundary state={dehydratedState}>
        <Suspense fallback={<CharacterListSkeleton count={8} />}>
          <HydratedCharacterList filters={filters} />
        </Suspense>
      </HydrationBoundary>
    </div>
  );
}
