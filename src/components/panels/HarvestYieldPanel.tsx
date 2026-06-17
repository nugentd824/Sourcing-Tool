"use client";

import type { CropYieldEstimate } from "@/lib/types";
import type { ResourceState } from "@/hooks/useResource";
import { Panel } from "@/components/Panel";
import { SourceBadge, ConfidenceBadge } from "@/components/Badges";
import { formatNumber, formatSignedPct } from "@/lib/format";

const SEVERITY_STYLES: Record<string, string> = {
  low: "border-slate-700 bg-slate-800/60 text-slate-300",
  moderate: "border-amber-500/50 bg-amber-500/10 text-amber-300",
  high: "border-rose-500/50 bg-rose-500/10 text-rose-300",
};

export function HarvestYieldPanel({ state }: { state: ResourceState<CropYieldEstimate> }) {
  const { data, loading, error, notice } = state;

  return (
    <Panel
      title="Harvest & Yield"
      subtitle="Crop stage, area, yield vs. history & weather risk"
      loading={loading}
      error={error}
      notice={notice}
      isEmpty={!data}
      actions={data ? <ConfidenceBadge level={data.confidence} /> : undefined}
    >
      {data && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="label">Crop stage · {data.marketingYear}</div>
              <div className="text-base font-semibold text-slate-100">{data.cropStage}</div>
            </div>
            {data.stageProgressPct != null && (
              <div className="w-32">
                <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                  <span>Progress</span>
                  <span>{data.stageProgressPct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800">
                  <div className="h-2 rounded-full bg-accent" style={{ width: `${data.stageProgressPct}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric label="Yield" value={`${formatNumber(data.yield.value)}`} sub={data.yield.unit} />
            <Metric label="vs. prior yr" value={formatSignedPct(data.yield.vsPriorYearPct)} tone={data.yield.vsPriorYearPct >= 0 ? "pos" : "neg"} />
            <Metric label="vs. 5-yr avg" value={formatSignedPct(data.yield.vsFiveYearAvgPct)} tone={data.yield.vsFiveYearAvgPct >= 0 ? "pos" : "neg"} />
            {data.productionMnMt != null && <Metric label="Production" value={formatNumber(data.productionMnMt)} sub="Mn mt" />}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {data.plantedAreaMnHa != null && <Metric label="Planted area" value={formatNumber(data.plantedAreaMnHa)} sub="Mn ha" />}
            {data.harvestedAreaMnHa != null && <Metric label="Harvested area" value={formatNumber(data.harvestedAreaMnHa)} sub="Mn ha" />}
          </div>

          {data.conditionRatings && data.conditionRatings.length > 0 && (
            <div>
              <div className="label mb-1">Crop condition ratings</div>
              <div className="flex h-6 w-full overflow-hidden rounded-md">
                {data.conditionRatings.map((r, i) => (
                  <div
                    key={r.label}
                    className={`flex items-center justify-center text-[10px] font-medium text-ink ${
                      i === 0 ? "bg-emerald-400" : i === 1 ? "bg-amber-400" : "bg-rose-400"
                    }`}
                    style={{ width: `${r.pct}%` }}
                    title={`${r.label}: ${r.pct}%`}
                  >
                    {r.pct >= 12 ? `${r.pct}%` : ""}
                  </div>
                ))}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                {data.conditionRatings.map((r) => (
                  <span key={r.label}>{r.label}</span>
                ))}
              </div>
            </div>
          )}

          {data.weatherRisks.length > 0 && (
            <div>
              <div className="label mb-1">Weather & agronomic risks</div>
              <ul className="space-y-1.5">
                {data.weatherRisks.map((w) => (
                  <li key={w.label} className="flex items-start gap-2">
                    <span className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${SEVERITY_STYLES[w.severity]}`}>
                      {w.severity}
                    </span>
                    <span className="text-sm text-slate-300">
                      {w.label}
                      {w.note && <span className="text-slate-500"> — {w.note}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-sm leading-relaxed text-slate-300">{data.summary}</p>

          <SourceBadge source={data.source} />
        </div>
      )}
    </Panel>
  );
}

function Metric({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "pos" | "neg" }) {
  const toneClass = tone === "pos" ? "text-emerald-400" : tone === "neg" ? "text-rose-400" : "text-slate-100";
  return (
    <div className="rounded-lg border border-slate-800 bg-ink-soft/60 px-3 py-2">
      <div className="label">{label}</div>
      <div className={`text-lg font-semibold tabular-nums ${toneClass}`}>{value}</div>
      {sub && <div className="text-[11px] text-slate-500">{sub}</div>}
    </div>
  );
}
