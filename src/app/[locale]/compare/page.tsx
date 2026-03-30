/**
 * Character Compare Page
 *
 * Displays selected characters side by side for comparison.
 * URL format: /compare?ids=1,2,3
 */

import { Suspense } from 'react';

import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { ArrowLeft, Users, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { fetchCharacterById } from '@/features/characters/api/characters';
import { CharacterCompareCard } from '@/features/characters/components/character-compare-card';
import { CompareSkeleton } from '@/features/characters/components/character-skeleton';

import type { Character } from '@/features/characters/types';

interface ComparePageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ids?: string }>;
}

interface CompareContentProps {
  ids: number[];
}

// Parse and validate IDs from query string
function parseIds(idsString: string | undefined): number[] {
  if (!idsString) return [];
  
  return idsString
    .split(',')
    .map((id) => parseInt(id.trim(), 10))
    .filter((id) => !isNaN(id) && id > 0);
}

// Fetch characters server-side
async function fetchCharactersForCompare(ids: number[]): Promise<Character[]> {
  const characters = await Promise.all(
    ids.map(async (id) => {
      try {
        return await fetchCharacterById(id);
      } catch {
        return null;
      }
    })
  );
  
  return characters.filter((c): c is Character => c !== null);
}

// Compare content component
async function CompareContent({ ids }: CompareContentProps) {
  const t = await getTranslations('compare');
  const characters = await fetchCharactersForCompare(ids);
  
  if (characters.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-8 text-center dark:border-gray-700/60 dark:bg-card/40">
        <div className="mb-4 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-card dark:border-gray-700/50 dark:bg-card/60">
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
        <h2 className="mb-2 text-xl font-semibold">{t('noCharacters')}</h2>
        <p className="mb-4 text-muted-foreground">{t('selectCharacters')}</p>
        <Button asChild>
          <Link href="/">{t('goBack')}</Link>
        </Button>
      </div>
    );
  }
  
  if (characters.length === 1) {
    return (
      <div className="rounded-xl border-2 border-dashed border-amber-300 bg-amber-50 p-8 text-center dark:border-amber-800/60 dark:bg-amber-950/20">
        <div className="mb-4 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-dashed border-amber-300 bg-card dark:border-amber-800/50 dark:bg-card/60">
            <Users className="h-8 w-8 text-amber-500" />
          </div>
        </div>
        <h2 className="mb-2 text-xl font-semibold text-amber-600 dark:text-amber-300">{t('needMore')}</h2>
        <p className="mb-4 text-muted-foreground">{t('selectMore')}</p>
        <Button asChild>
          <Link href="/">{t('goBack')}</Link>
        </Button>
      </div>
    );
  }
  
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {characters.map((character) => (
        <CharacterCompareCard key={character.id} character={character} />
      ))}
    </div>
  );
}

// Header section with back button
async function CompareHeader({ count }: { count: number }) {
  const t = await getTranslations('compare');
  
  return (
    <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50/70 backdrop-blur-sm p-4 dark:border-gray-700/60 dark:bg-card/40">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="border-dashed border-gray-300 dark:border-gray-700/50" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('back')}
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-semibold">{t('title')}</h1>
            <p className="text-sm text-muted-foreground">
              {t('comparing', { count })}
            </p>
          </div>
        </div>
        
        <Button variant="outline" size="sm" className="border-dashed border-gray-300 dark:border-gray-700/50" asChild>
          <Link href="/">
            <X className="mr-2 h-4 w-4" />
            {t('clear')}
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default async function ComparePage({ params, searchParams }: ComparePageProps) {
  await params;
  const { ids: idsString } = await searchParams;
  const ids = parseIds(idsString);
  
  // Redirect if no valid IDs
  if (ids.length === 0) {
    redirect('/');
  }
  
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-6">
          {/* Header */}
          <CompareHeader count={ids.length} />
          
          {/* Character Comparison */}
          <Suspense fallback={<CompareSkeleton count={ids.length} />}>
            <CompareContent ids={ids} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
