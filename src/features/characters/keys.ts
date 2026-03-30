/**
 * Query keys for character feature
 *
 * This file is shared between client and server - do NOT add 'use client'
 * Import from here in both hooks and SSR utilities
 */

import type { QueryKey } from '@tanstack/react-query';
import type { CharacterFilters } from './types';

/**
 * Query keys for proper cache management
 * Follows TanStack Query best practices with hierarchical structure
 */
export const characterKeys = {
  /** Base key for all character queries */
  all: ['characters'] as const,

  /** Key for character lists */
  lists: () => [...characterKeys.all, 'list'] as const,

  /** Key for specific filtered list */
  list: (filters: CharacterFilters): QueryKey => [...characterKeys.lists(), filters],

  /** Key for character details */
  details: () => [...characterKeys.all, 'detail'] as const,

  /** Key for specific character */
  detail: (id: number): QueryKey => [...characterKeys.details(), id],
} as const;
