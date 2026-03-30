/**
 * Language Switcher Component
 *
 * Dropdown to switch between supported languages with persistence.
 */

'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';

import { Check, Globe } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { cn } from '@/lib/utils';

import { localeLabels, locales, type Locale } from '@/i18n/config';

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const t = useTranslations('language');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  const handleLocaleChange = (newLocale: Locale): void => {
    if (newLocale === locale) {
      return;
    }

    // Get the current path without the locale prefix
    const pathWithoutLocale = pathname.replace(/^\/(en|tr)/, '') || '/';

    // Navigate to the new locale path
    router.push(`/${newLocale}${pathWithoutLocale}`);
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'gap-2 border-dashed border-gray-300 dark:border-gray-700/50',
            className
          )}
          aria-label={t('switcher')}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">{localeLabels[locale]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px]" sideOffset={4}>
        {locales.map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => {
              handleLocaleChange(l);
            }}
            className={cn(
              'flex items-center justify-between cursor-pointer',
              l === locale && 'bg-accent'
            )}
          >
            <span>{t(l)}</span>
            {l === locale && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
