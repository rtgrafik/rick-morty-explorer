/**
 * Modern Main Page for Rick and Morty Character Explorer
 *
 * Features:
 * - Professional header with navigation
 * - Hero section with stats (dashed container design)
 * - Modern filter bar with active feedback
 * - Responsive character grid
 * - Pagination controls
 * - Dark mode support
 */
import { Suspense } from 'react';

import { getTranslations } from 'next-intl/server';

import { Header } from '@/components/header';
import { ToastContainer } from '@/components/ui/toast';

import { fetchCharacters } from '@/features/characters/api/characters';
import { get } from '@/features/characters/api/client';
import { CharacterError } from '@/features/characters/components/character-error';
import { CharacterList } from '@/features/characters/components/character-list';
import { CharacterSelectionPanel } from '@/features/characters/components/character-selection-panel';
import { CharacterListSkeleton } from '@/features/characters/components/character-skeleton';
import { FilterBar } from '@/features/characters/components/filter-bar';
import { ApiClientError, isNetworkError, isNotFoundError } from '@/features/characters/types';
import type { CharacterFilters } from '@/features/characters/types';

// ============================================
// Types
// ============================================

interface HomePageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    page?: string;
    status?: string;
    gender?: string;
  }>;
}

interface CharacterListServerProps {
  filters: CharacterFilters;
}

// ============================================
// URL Parser
// ============================================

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

// ============================================
// Server Data Fetcher
// ============================================

async function CharacterListServer({ filters }: CharacterListServerProps) {
  try {
    const data = await fetchCharacters(filters);

    return (
      <CharacterList
        characters={data.results}
        totalPages={data.info.pages}
        currentPage={filters.page}
        totalCount={data.info.count}
      />
    );
  } catch (error) {
    if (isNotFoundError(error)) {
      return <CharacterError error={error as Error} reset={() => {}} />;
    }

    if (isNetworkError(error)) {
      return (
        <CharacterError
          error={error as Error}
          reset={() => {
            window.location.reload();
          }}
        />
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Failed to load characters';
    return (
      <CharacterError
        error={new ApiClientError(errorMessage, 0, 'UNKNOWN_ERROR')}
        reset={() => {
          window.location.reload();
        }}
      />
    );
  }
}

function CharacterListLoading() {
  return <CharacterListSkeleton count={8} showHeader />;
}

// ============================================
// API Info Types
// ============================================

interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

interface ApiInfoResponse {
  info: ApiInfo;
  results: unknown[];
}

// ============================================
// Hero Section
// ============================================

async function HeroSection() {
  const t = await getTranslations('hero');

  // Fetch real episode count from API
  let episodeCount = 42; // fallback
  try {
    const episodeData = await get<ApiInfoResponse>('episode', { timeout: 5000 });
    episodeCount = episodeData.info.count;
  } catch {
    // Use fallback value if API fails
  }

  return (
    <section className="relative overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 px-6 py-12 dark:border-gray-700/60 dark:bg-card/40 lg:px-12">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 -mt-16 -mr-16 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 -mb-16 -ml-16 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-dashed border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {t('version')}
              </span>
              <span className="text-xs text-muted-foreground">{t('apiCredit')}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">{t('title')}</h2>
            <p className="max-w-xl text-muted-foreground dark:text-gray-400">{t('description')}</p>
          </div>

          {/* Stats - Dashed Boxes */}
          <div className="flex gap-4 lg:gap-6">
            <div className="rounded-xl border-2 border-dashed border-gray-300 bg-card p-4 dark:border-gray-700/50 dark:bg-card/60">
              <p className="text-2xl font-bold text-primary">826</p>
              <p className="text-xs text-muted-foreground">{t('stats.characters')}</p>
            </div>
            <div className="rounded-xl border-2 border-dashed border-gray-300 bg-card p-4 dark:border-gray-700/50 dark:bg-card/60">
              <p className="text-2xl font-bold text-primary">{episodeCount}</p>
              <p className="text-xs text-muted-foreground">{t('stats.episodes')}</p>
            </div>
            <div className="rounded-xl border-2 border-dashed border-gray-300 bg-card p-4 dark:border-gray-700/50 dark:bg-card/60">
              <p className="text-2xl font-bold text-primary">126</p>
              <p className="text-xs text-muted-foreground">{t('stats.locations')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// Footer
// ============================================

async function Footer() {
  return (
    <footer className="border-t border-dashed border-gray-300 dark:border-gray-700/60 bg-muted/50 dark:bg-background/30">
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8" />
    </footer>
  );
}

// ============================================
// Main Page
// ============================================

export default async function HomePage({ params, searchParams }: HomePageProps) {
  await params; // Ensure params is awaited
  const sparams = await searchParams;
  const filters = parseSearchParams(sparams);
  const suspenseKey = `${filters.page}-${filters.status ?? 'all'}-${filters.gender ?? 'all'}`;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-6">
          {/* Hero Section */}
          <HeroSection />

          {/* Filters */}
          <section>
            <FilterBar />
          </section>

          {/* Character List */}
          <section>
            <Suspense key={suspenseKey} fallback={<CharacterListLoading />}>
              <CharacterListServer filters={filters} />
            </Suspense>
          </section>
        </div>
      </main>

      {/* Footer */}
      <Footer />

      {/* UI Overlays */}
      <CharacterSelectionPanel />
      <ToastContainer />
    </div>
  );
}
