"use client";

import type { Publication } from "@/lib/types";
import type { ResourceState } from "@/hooks/useResource";
import { Panel } from "@/components/Panel";
import { SampleDataBadge } from "@/components/Badges";
import { formatDate, relativeTime } from "@/lib/format";

const KIND_STYLES: Record<Publication["kind"], string> = {
  report: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  article: "border-violet-500/40 bg-violet-500/10 text-violet-300",
  "data-release": "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  forecast: "border-amber-500/40 bg-amber-500/10 text-amber-300",
};

const KIND_LABEL: Record<Publication["kind"], string> = {
  report: "Report",
  article: "Article",
  "data-release": "Data",
  forecast: "Forecast",
};

export function PublicationsPanel({ state }: { state: ResourceState<Publication[]> }) {
  const { data, loading, error, notice } = state;
  const items = data ?? [];
  const anySample = items.some((p) => p.isSample);

  return (
    <Panel
      title="Publications Feed"
      subtitle="Recent reports & articles for the active filter"
      loading={loading}
      error={error}
      notice={notice}
      isEmpty={!loading && items.length === 0}
      emptyMessage="No recent publications match this commodity, region, and search. Try widening your filters."
      actions={anySample ? <SampleDataBadge /> : undefined}
      className="lg:row-span-2"
    >
      <ul className="scroll-thin -mr-2 max-h-[34rem] space-y-2 overflow-y-auto pr-2">
        {items.map((p) => (
          <li key={p.id}>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg border border-slate-800 bg-ink-soft/40 p-3 transition hover:border-accent/50 hover:bg-ink-soft/80"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${KIND_STYLES[p.kind]}`}>
                  {KIND_LABEL[p.kind]}
                </span>
                <time className="text-[11px] text-slate-500" dateTime={p.publishedAt} title={formatDate(p.publishedAt)}>
                  {relativeTime(p.publishedAt)}
                </time>
              </div>
              <h3 className="text-sm font-medium leading-snug text-slate-100">{p.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.summary}</p>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="font-medium text-slate-400">{p.source}</span>
                <span aria-hidden>·</span>
                <span>{formatDate(p.publishedAt)}</span>
                <span aria-hidden>·</span>
                <span className="text-accent/80">Open ↗</span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
