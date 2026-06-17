"use client";

import type { PriceProjection } from "@/lib/types";
import type { ResourceState } from "@/hooks/useResource";
import { Panel } from "@/components/Panel";
import { SourceBadge, ConfidenceBadge, Sentiment } from "@/components/Badges";
import { ProjectionRangeBar } from "@/components/charts/ProjectionChart";
import { formatDate } from "@/lib/format";

const DIR_LABEL: Record<string, string> = { bullish: "▲ bullish", bearish: "▼ bearish", mixed: "◆ mixed" };

export function PriceProjectionPanel({ state }: { state: ResourceState<PriceProjection> }) {
  const { data, loading, error, notice } = state;

  return (
    <Panel
      title="Price Projection"
      subtitle={data ? `${data.horizonMonths}-month outlook · target ${formatDate(data.targetDate)}` : "Forward scenario range"}
      loading={loading}
      error={error}
      notice={notice}
      isEmpty={!data}
      actions={data ? <ConfidenceBadge level={data.confidence} /> : undefined}
    >
      {data && (
        <div className="space-y-4">
          {/* Mandatory: scenario estimate, not advice. */}
          <div className="rounded-md border border-slate-700 bg-slate-800/40 px-3 py-2 text-[11px] leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-300">Decision-support estimate — not financial advice.</span>{" "}
            Shown as a low/base/high range under explicit assumptions. Not a guarantee of future prices.
          </div>

          <ProjectionRangeBar projection={data} />

          <div>
            <div className="label mb-1">Key drivers</div>
            <ul className="space-y-1.5">
              {data.drivers.map((d) => (
                <li key={d.label} className="flex items-start justify-between gap-3 text-sm">
                  <span className="text-slate-300">
                    {d.label}
                    {d.weight === "primary" && <span className="ml-1 text-[10px] uppercase text-slate-500">primary</span>}
                  </span>
                  <Sentiment value={d.direction}>
                    <span className="whitespace-nowrap text-xs font-medium">{DIR_LABEL[d.direction] ?? d.direction}</span>
                  </Sentiment>
                </li>
              ))}
            </ul>
          </div>

          <details className="group rounded-md border border-slate-800 bg-ink-soft/50 px-3 py-2">
            <summary className="cursor-pointer list-none text-xs font-semibold text-slate-400 marker:hidden">
              <span className="group-open:hidden">▸ </span>
              <span className="hidden group-open:inline">▾ </span>
              Assumptions ({data.assumptions.length})
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-400">
              {data.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </details>

          <p className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] leading-relaxed text-amber-200/80">
            {data.disclaimer}
          </p>

          <SourceBadge source={data.source} />
        </div>
      )}
    </Panel>
  );
}
