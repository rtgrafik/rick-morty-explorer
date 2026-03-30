/**
 * Error boundary component for character list
 */

'use client';

import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  error: Error;
  reset: () => void;
}

export function CharacterError({ error, reset }: ErrorBoundaryProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-destructive/50 bg-destructive/10 py-16 text-center">
      <h3 className="text-lg font-semibold text-destructive">Something went wrong</h3>
      <p className="mt-2 max-w-md text-muted-foreground">
        {error.message || 'Failed to load characters. Please try again.'}
      </p>
      <Button onClick={reset} className="mt-4" variant="outline">
        Try again
      </Button>
    </div>
  );
}
