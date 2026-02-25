
import React from 'react';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';

/**
 * Global loading segment for Next.js 15 App Router.
 * Provides instant visual feedback during navigation transitions.
 */
export default function GlobalLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-500">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse scale-150" />
        <PhoenixLogo className="h-12 w-12 text-primary animate-bounce" />
      </div>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground animate-pulse">
        Synchronizing...
      </p>
    </div>
  );
}
