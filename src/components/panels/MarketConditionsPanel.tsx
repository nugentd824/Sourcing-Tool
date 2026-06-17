"use client";

import type { PriceSeries } from "@/lib/types";
import type { ResourceState } from "@/hooks/useResource";
import { Panel } from "@/components/Panel";
import { SourceBadge, Sentiment, TrendArrow } from "@/components/Badges";
import { PriceTrendChart } from "@/components/charts/PriceTrendChart";
import { formatNumber, formatSignedPct } from "@/lib/format";

export function MarketConditionsPanel({ state }: { state: ResourceState<PriceSeries> }) {
  const { data, loading, error, notice } = state;
  const up = (data?.change.percent ?? 0) >= 0;

  return (
    <Panel
      title="Market Conditions"
      subtitle="Current price, 12-month trend & supply/demand signals"
      loading={loading}
      error={error}
      notice={notice}
      isEmpty={!data}
    >
      {data && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="label">Spot</div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold tabular-nums text-slate-100">{formatNumber(data.spot)}</span>
                <span className="text-sm text-slate-500">{data.unit}</span>
              </div>
              <div className={`mt-1 text-sm font-medium ${up ? "text-emerald-400" : "text-rose-400"}`}>
                <TrendArrow trend={up ? "up" : "down"} /> {formatNumber(data.change.absolute)} ({formatSignedPct(data.change.percent)})
              </div>
            </div>
            {data.futures != null && (
              <div className="text-right">
                <div className="label">Futures</div>
                <div className="text-lg font-semibold tabular-nums text-slate-200">{formatNumber(data.futures)}</div>
                {data.futuresContract && <div className="text-[11px] text-slate-500">{data.futuresContract}</div>}
              </div>
            )}
          </div>

          <PriceTrendChart history={data.history} unit={data.unit} />

          <div>
            <div className="label mb-1">Supply / demand signals</div>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-slate-800 bg-slate-800 sm:grid-cols-2">
              {data.signals.map((s) => (
                <div key={s.label} className="flex items-center justify-between gap-2 bg-ink-panel px-3 py-2">
                  <span className="text-xs text-slate-400">{s.label}</span>
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Sentiment value={s.sentiment}>{s.value}</Sentiment>
                    <TrendArrow trend={s.trend} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-300">{data.summary}</p>

          <SourceBadge source={data.source} />
        </div>
      )}
    </Panel>
  );
}
