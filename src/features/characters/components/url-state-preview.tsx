/**
 * URL State Preview Component
 *
 * Visual demonstration of how filters and pagination update the URL.
 * This helps users understand that their filters are shareable via URL.
 */

'use client';

import { useEffect, useState } from 'react';

import { Check, Copy, Link2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import {
  type GenderValue,
  type StatusValue,
  useCharacterFilters,
} from '@/features/characters/hooks/use-character-filters';

/**
 * Build URL string from current filters
 */
function buildUrlString(
  baseUrl: string,
  page: number,
  status: StatusValue,
  gender: GenderValue
): string {
  const params = new URLSearchParams();

  if (page > 1) {
    params.set('page', String(page));
  }
  if (status !== 'all') {
    params.set('status', status);
  }
  if (gender !== 'all') {
    params.set('gender', gender);
  }

  const queryString = params.toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * URL State Preview
 * Shows current URL state and allows copying shareable link
 */
export function UrlStatePreview() {
  const { filters, hasActiveFilters } = useCharacterFilters();
  const [copied, setCopied] = useState(false);

  // Build current URL (client-side only)
  const [baseUrl, setBaseUrl] = useState('');

  // Set base URL on mount (to avoid hydration mismatch)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setBaseUrl(window.location.origin + window.location.pathname);
    }
  }, []);

  const currentUrl = buildUrlString(baseUrl || '/', filters.page, filters.status, filters.gender);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Clipboard API not available
    }
  };

  // Only show if there are active filters or page > 1
  const hasState = hasActiveFilters || filters.page > 1;

  if (!hasState) {
    return null;
  }

  return (
    <div className="rounded-lg border bg-muted/50 p-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link2 className="h-3.5 w-3.5" />
        <span className="font-medium">Shareable URL:</span>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <code className="flex-1 truncate rounded bg-background px-2 py-1.5 text-xs font-mono">
          {currentUrl}
        </code>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={handleCopy}
          title="Copy URL to clipboard"
        >
          {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>

      {/* Active params display */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="text-xs text-muted-foreground">Active params:</span>
        {filters.page > 1 && (
          <Badge variant="secondary" className="text-[10px]">
            page={filters.page}
          </Badge>
        )}
        {filters.status !== 'all' && (
          <Badge variant="secondary" className="text-[10px]">
            status={filters.status}
          </Badge>
        )}
        {filters.gender !== 'all' && (
          <Badge variant="secondary" className="text-[10px]">
            gender={filters.gender}
          </Badge>
        )}
      </div>
    </div>
  );
}

/**
 * Compact URL state indicator
 * Shows just the active filters as badges
 */
export function UrlStateIndicator() {
  const { filters, hasActiveFilters } = useCharacterFilters();

  if (!hasActiveFilters && filters.page === 1) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {filters.page > 1 && (
        <Badge variant="outline" className="text-[10px]">
          Page {filters.page}
        </Badge>
      )}
      {filters.status !== 'all' && (
        <Badge variant="outline" className="text-[10px] capitalize">
          {filters.status}
        </Badge>
      )}
      {filters.gender !== 'all' && (
        <Badge variant="outline" className="text-[10px] capitalize">
          {filters.gender}
        </Badge>
      )}
    </div>
  );
}
