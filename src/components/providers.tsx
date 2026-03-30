/**
 * Provider components wrapper
 *
 * Architecture:
 * - NextIntlClientProvider: Internationalization (must match server locale)
 * - ThemeProvider: Dark/light mode support
 * - NuqsAdapter: URL state management
 * - QueryClientProvider: TanStack Query for server state
 *
 * IMPORTANT: This is a client component, but locale/messages are passed from
 * the server layout and must NOT be recomputed on the client to avoid hydration mismatches.
 */

'use client';

import { type ReactNode, useState } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { NextIntlClientProvider } from 'next-intl';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

import { ThemeProvider } from '@/components/theme-provider';

import type { Locale } from '@/i18n/config';

interface ProvidersProps {
  children: ReactNode;
  /** Locale is determined server-side and passed down. NEVER recompute on client. */
  locale: Locale;
  /** Messages are loaded server-side and passed down. */
  messages: Record<string, unknown>;
}

/**
 * QueryClient configuration for TanStack Query
 * Optimized for SSR with stale-while-revalidate pattern
 */
function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
        gcTime: 5 * 60 * 1000,
        refetchOnMount: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') {
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

/**
 * Main providers wrapper
 *
 * NOTE: Locale and messages are server-determined and passed as props.
 * We use them directly without any client-side modification to ensure
 * hydration consistency with the server-rendered HTML (including <html lang>).
 */
export function Providers({ children, locale, messages }: ProvidersProps) {
  const [queryClient] = useState(getQueryClient);

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ThemeProvider defaultTheme="system" storageKey="rick-morty-theme">
        <NuqsAdapter>
          <QueryClientProvider client={queryClient}>
            {children}
            <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
          </QueryClientProvider>
        </NuqsAdapter>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}

export { QueryClient } from '@tanstack/react-query';
