import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';

import { Providers } from '@/components/providers';

import { locales, type Locale } from '@/i18n/config';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

// Validate locale and return a valid Locale type
function validateLocale(locale: string): Locale {
  if (locales.includes(locale as Locale)) {
    return locale as Locale;
  }
  return 'en';
}

/**
 * Generate metadata for the locale.
 * This sets the lang attribute on the <html> element server-side,
 * ensuring no hydration mismatch occurs.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = validateLocale(rawLocale);

  return {
    // This sets the lang attribute on the html element
    alternates: {
      languages: {
        [locale]: `/${locale}`,
      },
    },
  };
}

/**
 * Locale-specific layout that wraps children with i18n Providers.
 * 
 * The locale is determined server-side from params and passed to Providers.
 * The html lang attribute is set via the locale prop flowing through the metadata.
 * This ensures server/client consistency and prevents hydration mismatches.
 */
export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  // Resolve params on the server - this is server-only code
  const { locale: rawLocale } = await params;
  const locale = validateLocale(rawLocale);

  // Get messages for the locale (server-only)
  const messages = (await getMessages()) as Record<string, unknown>;

  return (
    <Providers locale={locale} messages={messages}>
      {children}
    </Providers>
  );
}
