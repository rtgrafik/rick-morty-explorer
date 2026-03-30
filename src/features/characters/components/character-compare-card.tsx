/**
 * Character Compare Card Component
 *
 * Displays a character's details for comparison with other characters.
 */

import { useTranslations } from 'next-intl';
import Image from 'next/image';

import { MapPin, Tv, User, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import type { Character } from '@/features/characters/types';

import { cn } from '@/lib/utils';

interface CharacterCompareCardProps {
  character: Character;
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

function StatusBadge({ status }: { status: Character['status'] }) {
  return (
    <Badge
      className={cn(
        'border border-dashed px-2 py-0.5 text-xs font-semibold shadow-sm backdrop-blur-sm',
        getStatusColor(status)
      )}
    >
      <span
        className={cn(
          'mr-1.5 h-1.5 w-1.5 rounded-full animate-pulse',
          getStatusDot(status)
        )}
      />
      {status}
    </Badge>
  );
}

interface CompareItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number | null;
}

function CompareItem({ icon, label, value }: CompareItemProps) {
  const displayValue = value ?? 'Unknown';
  
  return (
    <div className="flex items-start gap-2 rounded-lg border border-dashed border-gray-200 bg-muted/30 p-2 dark:border-gray-700/50 dark:bg-muted/20">
      <div className="mt-0.5 shrink-0 text-muted-foreground">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium">{displayValue}</p>
      </div>
    </div>
  );
}

export function CharacterCompareCard({ character }: CharacterCompareCardProps) {
  const t = useTranslations('compare');
  
  const episodeCount = character.episode?.length ?? 0;
  
  return (
    <Card className="overflow-hidden border-2 border-dashed border-gray-300 bg-card/80 backdrop-blur-sm transition-colors hover:border-primary/30 dark:border-gray-700/60 dark:bg-card/50">
      {/* Character Image */}
      <div className="relative aspect-square overflow-hidden bg-muted dark:bg-muted/30">
        <Image
          src={character.image}
          alt={character.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover"
          priority={false}
        />
        
        {/* Status overlay */}
        <div className="absolute left-2 top-2">
          <StatusBadge status={character.status} />
        </div>
      </div>
      
      {/* Character Details */}
      <CardHeader className="p-3 pb-0">
        <CardTitle className="line-clamp-1 text-lg" title={character.name}>
          {character.name}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-2 p-3">
        {/* Gender */}
        <CompareItem
          icon={<User className="h-3.5 w-3.5" />}
          label={t('gender')}
          value={character.gender}
        />
        
        {/* Species */}
        <CompareItem
          icon={<Users className="h-3.5 w-3.5" />}
          label={t('species')}
          value={character.species}
        />
        
        {/* Origin */}
        <CompareItem
          icon={<MapPin className="h-3.5 w-3.5" />}
          label={t('origin')}
          value={character.origin?.name}
        />
        
        {/* Location */}
        <CompareItem
          icon={<MapPin className="h-3.5 w-3.5" />}
          label={t('location')}
          value={character.location?.name}
        />
        
        {/* Episode Count */}
        <CompareItem
          icon={<Tv className="h-3.5 w-3.5" />}
          label={t('episodes')}
          value={episodeCount}
        />
      </CardContent>
    </Card>
  );
}
