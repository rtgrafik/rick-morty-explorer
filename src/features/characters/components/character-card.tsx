/**
 * Modern Character Card Component
 *
 * Sleek card with hover effects, status indicators, and selection support.
 * Uses dashed container design for a consistent modern look.
 */

'use client';

import { useState } from 'react';

import { useTranslations } from 'next-intl';
import Image from 'next/image';

import { Check, Dna, ExternalLink, Heart, MapPin, Plus, Tv, User } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

import type { Character } from '@/features/characters/types';

import { cn } from '@/lib/utils';

import { useUIStore } from '@/stores';

interface CharacterCardProps {
  character: Character;
  priority?: boolean;
}

function getStatusColor(status: Character['status']): string {
  switch (status) {
    case 'Alive':
      return 'bg-emerald-500 text-emerald-50';
    case 'Dead':
      return 'bg-rose-500 text-rose-50';
    case 'unknown':
    default:
      return 'bg-slate-500 text-slate-50';
  }
}

function getStatusDot(status: Character['status']): string {
  switch (status) {
    case 'Alive':
      return 'bg-emerald-400';
    case 'Dead':
      return 'bg-rose-400';
    case 'unknown':
    default:
      return 'bg-slate-400';
  }
}

function getGenderIcon(gender: Character['gender']): string {
  switch (gender) {
    case 'Male':
      return '♂';
    case 'Female':
      return '♀';
    default:
      return '○';
  }
}

export function CharacterCard({ character, priority = false }: CharacterCardProps) {
  const t = useTranslations();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const { isSelectionMode, isSelected, toggleCharacterSelection, addToast } = useUIStore();

  const selected = isSelected(character.id);
  const maxReached = useUIStore((state) => state.selectedCharacters.size >= 10);

  const handleClick = () => {
    if (isSelectionMode) {
      if (!selected && maxReached) {
        addToast({
          message: t('characterCard.maxSelectionReached'),
          type: 'warning',
          duration: 3000,
        });
        return;
      }
      toggleCharacterSelection(character);
    }
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden transition-all duration-300',
        'rounded-xl border-2 border-dashed border-gray-300 bg-card',
        'dark:border-gray-700/60 dark:bg-card/40',
        'flex flex-col h-full',
        isSelectionMode && 'cursor-pointer',
        selected && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
        !selected && 'hover:border-gray-400 hover:bg-muted/60 dark:hover:border-gray-600/50 dark:hover:bg-muted/30'
      )}
      onClick={handleClick}
      onMouseEnter={() => {
        setIsHovered(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
    >
      {/* Image Section */}
      <div className="relative aspect-square overflow-hidden m-3 rounded-lg border border-dashed border-gray-200 dark:border-gray-700/50 flex-shrink-0">
        {/* Loading Skeleton */}
        {!imageLoaded && <Skeleton className="absolute inset-0" />}

        {/* Character Image */}
        <Image
          src={character.image}
          alt={character.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={cn(
            'object-cover transition-all duration-500',
            imageLoaded ? 'opacity-100' : 'opacity-0',
            isHovered && 'scale-105'
          )}
          priority={priority}
          onLoad={() => {
            setImageLoaded(true);
          }}
        />

        {/* Selection Overlay */}
        {isSelectionMode && (
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center transition-colors duration-200',
              selected ? 'bg-primary/20' : 'bg-black/0 group-hover:bg-black/20'
            )}
          >
            <div
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-200',
                selected
                  ? 'border-primary bg-primary text-primary-foreground scale-100 shadow-lg'
                  : 'border-white/80 bg-black/40 text-white scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100'
              )}
            >
              {selected ? (
                <Check className="h-7 w-7" strokeWidth={3} />
              ) : (
                <Plus className="h-7 w-7" strokeWidth={3} />
              )}
            </div>
          </div>
        )}

        {/* Hover Actions */}
        {!isSelectionMode && (
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 flex justify-end p-3 transition-all duration-200',
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            )}
          >
            <button
              className="flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg backdrop-blur-sm transition-colors hover:bg-background border border-dashed"
              aria-label={t('characterCard.viewDetails')}
            >
              <ExternalLink className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute left-3 top-3">
          <Badge
            className={cn(
              'border border-dashed px-2 py-0.5 text-xs font-semibold shadow-sm backdrop-blur-sm',
              getStatusColor(character.status)
            )}
          >
            <span
              className={cn(
                'mr-1.5 h-1.5 w-1.5 rounded-full animate-pulse',
                getStatusDot(character.status)
              )}
            />
            {character.status}
          </Badge>
        </div>

        {/* Episode Count Badge */}
        <div className="absolute right-3 top-3">
          <Badge
            variant="secondary"
            className="bg-background/80 text-xs backdrop-blur-sm border border-dashed border-gray-300 dark:border-gray-600 flex items-center gap-1"
          >
            <Tv className="h-3 w-3" />
            {character.episode?.length ?? 0}
          </Badge>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 pt-0 flex-1 flex flex-col">
        {/* Name & Gender */}
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold leading-tight" title={character.name}>
            {character.name}
          </h3>
          <span className="text-muted-foreground text-sm">{getGenderIcon(character.gender)}</span>
        </div>

        {/* Species - Dashed Box */}
        <div className="mb-3 flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 bg-muted/50 px-2 py-1.5 text-sm text-muted-foreground dark:border-gray-700/50 dark:bg-muted/30">
          <Dna className="h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-1">{character.species}</span>
        </div>

        {/* Info Grid - Dashed Boxes - grows to fill space */}
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 bg-muted/50 px-2 py-1 text-xs text-muted-foreground dark:border-gray-700/50 dark:bg-muted/30">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="line-clamp-1">{character.location.name}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 bg-muted/50 px-2 py-1 text-xs text-muted-foreground dark:border-gray-700/50 dark:bg-muted/30">
            <Heart className="h-3 w-3 shrink-0" />
            <span className="line-clamp-1">{character.origin.name}</span>
          </div>
          {character.type && (
            <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 bg-muted/50 px-2 py-1 text-xs text-muted-foreground dark:border-gray-700/50 dark:bg-muted/30">
              <User className="h-3 w-3 shrink-0" />
              <span className="line-clamp-1">{character.type}</span>
            </div>
          )}
        </div>

        {/* Gender Badge - always at bottom */}
        <div className="mt-3 flex items-center gap-2">
          <Badge variant="outline" className="text-xs font-normal border-dashed border-gray-300 dark:border-gray-700/50">
            {character.gender}
          </Badge>
        </div>
      </div>
    </div>
  );
}

export function CharacterCardCompact({ character }: CharacterCardProps) {
  const { isSelectionMode, isSelected, toggleCharacterSelection } = useUIStore();
  const selected = isSelected(character.id);

  const handleClick = () => {
    if (isSelectionMode) {
      toggleCharacterSelection(character);
    }
  };

  return (
    <div
      className={cn(
        'flex overflow-hidden transition-all duration-200',
        'rounded-xl border-2 border-dashed border-gray-300 bg-card',
        'dark:border-gray-700/60 dark:bg-card/40',
        isSelectionMode && 'cursor-pointer',
        selected && 'ring-2 ring-primary ring-offset-2',
        !selected && 'hover:border-gray-400 dark:hover:border-gray-500'
      )}
      onClick={handleClick}
    >
      {/* Thumbnail */}
      <div className="relative h-24 w-24 shrink-0 overflow-hidden m-2 rounded-lg border border-dashed border-gray-200 dark:border-gray-700">
        <Image
          src={character.image}
          alt={character.name}
          fill
          className="object-cover"
          sizes="112px"
        />

        {isSelectionMode && selected && (
          <div className="absolute inset-0 flex items-center justify-center bg-primary/30">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="h-5 w-5" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-center p-3">
        <h3 className="line-clamp-1 font-semibold" title={character.name}>
          {character.name}
        </h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">{character.species}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          <Badge className={cn('text-[10px] px-1.5 py-0 border-dashed', getStatusColor(character.status))}>
            {character.status}
          </Badge>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-dashed border-gray-300 dark:border-gray-700/50">
            {character.gender}
          </Badge>
        </div>
      </div>
    </div>
  );
}
