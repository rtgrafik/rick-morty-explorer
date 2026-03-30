/**
 * Modern Pagination Component
 *
 * Elegant pagination with smooth transitions and responsive design.
 */

'use client';

import { useTranslations } from 'next-intl';

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Button } from './button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  maxVisible?: number;
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
  maxVisible: number
): Array<number | string> {
  const pages: Array<number | string> = [];

  if (totalPages <= maxVisible + 2) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  const halfVisible = Math.floor(maxVisible / 2);
  let startPage = Math.max(2, currentPage - halfVisible);
  const endPage = Math.min(totalPages - 1, startPage + maxVisible - 1);

  if (endPage === totalPages - 1) {
    startPage = Math.max(2, endPage - maxVisible + 1);
  }

  pages.push(1);

  if (startPage > 2) {
    pages.push('...');
  } else if (startPage === 2) {
    pages.push(2);
  }

  for (let i = Math.max(2, startPage); i <= Math.min(totalPages - 1, endPage); i++) {
    if (!pages.includes(i)) {
      pages.push(i);
    }
  }

  if (endPage < totalPages - 1) {
    pages.push('...');
  } else if (endPage === totalPages - 1 && !pages.includes(totalPages - 1)) {
    pages.push(totalPages - 1);
  }

  if (totalPages > 1 && !pages.includes(totalPages)) {
    pages.push(totalPages);
  }

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
  maxVisible = 5,
}: PaginationProps) {
  const t = useTranslations('pagination');

  if (totalPages <= 1) {
    return null;
  }

  const pages = getPageNumbers(currentPage, totalPages, maxVisible);
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  const handlePageChange = (page: number): void => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  return (
    <nav
      role="navigation"
      aria-label={t('pageOf', { current: currentPage, total: totalPages })}
      className={cn('flex flex-col items-center gap-3', className)}
    >
      {/* Page Info */}
      <p className="text-sm text-muted-foreground">
        {t('pageOf', { current: currentPage, total: totalPages })}
      </p>

      {/* Pagination Controls */}
      <div className="flex items-center gap-1">
        {/* First Page */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            handlePageChange(1);
          }}
          disabled={!canGoPrevious}
          className="h-9 w-9 hidden sm:flex"
          aria-label={t('firstPage')}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>

        {/* Previous Page */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            handlePageChange(currentPage - 1);
          }}
          disabled={!canGoPrevious}
          className="h-9 w-9"
          aria-label={t('previousPage')}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1 px-1">
          {pages.map((page, index) => (
            <div key={`page-${index}`}>
              {page === '...' ? (
                <span className="px-2 py-2 text-sm text-muted-foreground" aria-hidden="true">
                  …
                </span>
              ) : (
                <Button
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => {
                    handlePageChange(page as number);
                  }}
                  className={cn(
                    'h-9 w-9 text-sm font-medium transition-all',
                    currentPage === page && 'pointer-events-none shadow-sm'
                  )}
                  aria-current={currentPage === page ? 'page' : undefined}
                  aria-label={t('pageNumber', { number: page })}
                >
                  {page}
                </Button>
              )}
            </div>
          ))}
        </div>

        {/* Next Page */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            handlePageChange(currentPage + 1);
          }}
          disabled={!canGoNext}
          className="h-9 w-9"
          aria-label={t('nextPage')}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>

        {/* Last Page */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            handlePageChange(totalPages);
          }}
          disabled={!canGoNext}
          className="h-9 w-9 hidden sm:flex"
          aria-label={t('lastPage')}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}

interface CompactPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function CompactPagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: CompactPaginationProps) {
  const t = useTranslations('pagination');

  if (totalPages <= 1) {
    return null;
  }

  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <nav
      role="navigation"
      aria-label={t('pageOf', { current: currentPage, total: totalPages })}
      className={cn('flex items-center gap-2', className)}
    >
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          onPageChange(currentPage - 1);
        }}
        disabled={!canGoPrevious}
        className="h-8 gap-1 px-2"
      >
        <ChevronLeft className="h-4 w-4" />
        {t('prev')}
      </Button>

      <span className="text-sm text-muted-foreground px-2">
        {t('pageOf', { current: currentPage, total: totalPages })}
      </span>

      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          onPageChange(currentPage + 1);
        }}
        disabled={!canGoNext}
        className="h-8 gap-1 px-2"
      >
        {t('next')}
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}
