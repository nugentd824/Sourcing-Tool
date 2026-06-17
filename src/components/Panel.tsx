"use client";

// =============================================================================
// Shared panel shell. Centralizes the panel chrome plus the four render states
// every panel needs: loading, error, empty, and content. Keeps loading/empty
// behavior consistent across the dashboard.
// =============================================================================

import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  subtitle?: string;
  /** Rendered at the top-right of the header (badges, controls). */
  actions?: ReactNode;
  loading?: boolean;
  error?: string | null;
  /** Non-fatal notice (e.g. degraded to sample data). */
  notice?: string;
  /** When true (and not loading/error), show the empty state. */
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
  children: ReactNode;
}

export function Panel({
  title,
  subtitle,
  actions,
  loading,
  error,
  notice,
  isEmpty,
  emptyMessage = "No data available for this selection.",
  className = "",
  children,
}: PanelProps) {
  return (
    <section className={`panel flex flex-col ${className}`} aria-busy={loading || undefined}>
      <header className="panel-header">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </header>

      {notice && !loading && !error && (
        <div className="mx-4 mt-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300">
          {notice}
        </div>
      )}

      <div className="flex-1 p-4">
        {loading ? (
          <PanelSkeleton />
        ) : error ? (
          <PanelError message={error} />
        ) : isEmpty ? (
          <PanelEmpty message={emptyMessage} />
        ) : (
          children
        )}
      </div>
    </section>
  );
}

function PanelSkeleton() {
  return (
    <div className="animate-pulse space-y-3" role="status" aria-label="Loading">
      <div className="h-7 w-1/3 rounded bg-slate-800" />
      <div className="h-24 w-full rounded bg-slate-800/70" />
      <div className="grid grid-cols-2 gap-2">
        <div className="h-5 rounded bg-slate-800/70" />
        <div className="h-5 rounded bg-slate-800/70" />
        <div className="h-5 rounded bg-slate-800/70" />
        <div className="h-5 rounded bg-slate-800/70" />
      </div>
    </div>
  );
}

function PanelError({ message }: { message: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 py-8 text-center">
      <div className="text-2xl" aria-hidden>
        ⚠️
      </div>
      <p className="text-sm font-medium text-rose-300">Couldn&apos;t load this panel</p>
      <p className="max-w-sm text-xs text-slate-500">{message}</p>
    </div>
  );
}

function PanelEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 py-8 text-center">
      <div className="text-2xl text-slate-600" aria-hidden>
        ∅
      </div>
      <p className="max-w-sm text-xs text-slate-500">{message}</p>
    </div>
  );
}
