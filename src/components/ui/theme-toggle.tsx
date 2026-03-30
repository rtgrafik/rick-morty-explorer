/**
 * Theme Toggle Component
 *
 * Button to toggle between light and dark modes.
 */

'use client';

import { useTranslations } from 'next-intl';

import { Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/theme-provider';

import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const t = useTranslations('theme');
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      className={cn(
        'border-dashed border-gray-300 dark:border-gray-700/50 relative overflow-hidden',
        className
      )}
      aria-label={resolvedTheme === 'dark' ? t('toggleLight') : t('toggleDark')}
    >
      <Sun
        className={cn(
          'h-4 w-4 transition-all duration-300',
          resolvedTheme === 'dark'
            ? 'rotate-90 scale-0 opacity-0'
            : 'rotate-0 scale-100 opacity-100'
        )}
      />
      <Moon
        className={cn(
          'absolute h-4 w-4 transition-all duration-300',
          resolvedTheme === 'dark'
            ? 'rotate-0 scale-100 opacity-100'
            : '-rotate-90 scale-0 opacity-0'
        )}
      />
      <span className="sr-only">
        {resolvedTheme === 'dark' ? t('toggleLight') : t('toggleDark')}
      </span>
    </Button>
  );
}
