/**
 * SSR Info Modal
 *
 * Displays the SSR + hydration explanation in a modal dialog.
 */

'use client';

import { useTranslations } from 'next-intl';

import { BookOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { cn } from '@/lib/utils';

interface SsrInfoModalProps {
  className?: string;
}

export function SsrInfoModal({ className }: SsrInfoModalProps) {
  const t = useTranslations('hydration');

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'hidden sm:flex gap-2 border-dashed border-gray-300 dark:border-gray-700/50',
            className
          )}
        >
          <BookOpen className="h-4 w-4" />
          {t('modal.button')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            {t('title')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Explanation Steps */}
          <div className="rounded-xl border-2 border-dashed border-gray-300 bg-muted/50 p-5 text-sm dark:border-gray-700/60 dark:bg-card/40">
            <p className="font-semibold text-foreground mb-3">{t('title')}</p>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
              <li>{t('steps.0')}</li>
              <li>{t('steps.1')}</li>
              <li>{t('steps.2')}</li>
              <li>{t('steps.3')}</li>
              <li>{t('steps.4')}</li>
            </ol>
          </div>

          {/* Technical Details */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">{t('modal.technicalDetails')}</h4>
            <div className="grid gap-3 text-sm">
              <div className="flex items-center justify-between rounded-lg border border-dashed border-gray-300 bg-muted/50 p-3 dark:border-gray-700/50 dark:bg-card/50">
                <span className="text-muted-foreground">{t('modal.labels.dataSource')}</span>
                <span className="font-mono text-xs text-primary">{t('modal.values.dataSource')}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-dashed border-gray-300 bg-muted/50 p-3 dark:border-gray-700/50 dark:bg-card/50">
                <span className="text-muted-foreground">{t('modal.labels.staleTime')}</span>
                <span className="font-mono text-xs">{t('modal.values.staleTime')}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-dashed border-gray-300 bg-muted/50 p-3 dark:border-gray-700/50 dark:bg-card/50">
                <span className="text-muted-foreground">{t('modal.labels.initialData')}</span>
                <span className="font-mono text-xs">{t('modal.values.initialData')}</span>
              </div>
            </div>
          </div>

          {/* Status Indicators */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{t('modal.status.cacheReady')}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              <span>{t('modal.status.liveUpdates')}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
