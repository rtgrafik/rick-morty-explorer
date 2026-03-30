/**
 * Modern Header Component
 *
 * Professional header with dashed container design, logo, navigation,
 * theme toggle, language switcher, and selection mode controls.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { Activity, Sparkles, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { SsrInfoModal } from '@/components/ui/ssr-info-modal';
import { ThemeToggle } from '@/components/ui/theme-toggle';

import { cn } from '@/lib/utils';

import { useUIStore } from '@/stores';

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  isActive?: boolean;
}

function NavLink({ href, children, icon, isActive }: NavLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all',
        isActive
          ? 'bg-muted text-primary border border-dashed border-gray-300 dark:bg-muted/50 dark:border-gray-600 dark:text-primary'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-muted/30 dark:hover:text-foreground'
      )}
    >
      {icon && <span className="h-4 w-4">{icon}</span>}
      {children}
    </Link>
  );
}

export function Header() {
  const t = useTranslations();
  const pathname = usePathname();
  const { isSelectionMode, setSelectionMode, selectedCharacters, clearSelection } = useUIStore();
  const selectedCount = selectedCharacters.size;

  // Remove locale from pathname for active state check
  const pathnameWithoutLocale = pathname.replace(/^\/(en|tr)/, '') || '/';

  return (
    <header className="sticky top-0 z-50 w-full">
      <div>
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-card/70 backdrop-blur-sm dark:border-gray-700/60 dark:bg-card/60">
          <div className="flex h-14 items-center gap-4 p-3 m-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 mr-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold leading-tight">{t('navigation.logoTitle')}</h1>
                <p className="text-xs text-muted-foreground">{t('navigation.logoSubtitle')}</p>
              </div>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <NavLink
                href="/"
                icon={<Activity className="h-4 w-4" />}
                isActive={pathnameWithoutLocale === '/'}
              >
                {t('navigation.home')}
              </NavLink>
              <SsrInfoModal />
            </nav>

            {/* Right Section */}
            <div className="ml-auto flex items-center gap-2">
              {/* Selection Mode Indicator */}
              {isSelectionMode && (
                <Badge
                  variant="secondary"
                  className="hidden sm:flex items-center gap-2 px-3 py-1 animate-fade-in border border-dashed border-gray-300 dark:border-gray-700/50 dark:bg-muted/60"
                >
                  <Users className="h-3.5 w-3.5" />
                  {selectedCount > 0
                    ? t('header.selectedCount', { count: selectedCount })
                    : t('header.selectionMode')}
                </Badge>
              )}

              {/* Selection Mode Toggle */}
              <Button
                variant={isSelectionMode ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  if (isSelectionMode) {
                    clearSelection();
                  } else {
                    setSelectionMode(true);
                  }
                }}
                className={cn(
                  'hidden sm:flex',
                  !isSelectionMode && 'border-dashed border-gray-300 dark:border-gray-700/50'
                )}
              >
                <Users className="mr-2 h-4 w-4" />
                {isSelectionMode ? t('header.done') : t('header.compare')}
              </Button>

              {/* Language Switcher */}
              <LanguageSwitcher />

              {/* Theme Toggle */}
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* Mobile Navigation - Dashed Container */}
        <div className="md:hidden">
          <div className="mx-4 mt-3 rounded-xl border-2 border-dashed border-gray-300 bg-card/70 p-2 backdrop-blur-sm dark:border-gray-700/60 dark:bg-card/60">
            <div className="flex items-center gap-1 overflow-x-auto">
              <NavLink
                href="/"
                icon={<Activity className="h-4 w-4" />}
                isActive={pathnameWithoutLocale === '/'}
              >
                {t('navigation.home')}
              </NavLink>
              <div className="flex items-center">
                <SsrInfoModal className="flex" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
