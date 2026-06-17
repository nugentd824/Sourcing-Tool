"use client";

import type { PriceProjection } from "@/lib/types";
import { formatNumber } from "@/lib/format";

// Horizontal low/base/high range bar. Lightweight + dependency-free so it reads
// instantly as a scenario range rather than a single predicted number.
export function ProjectionRangeBar({ projection }: { projection: PriceProjection }) {
  const low = projection.scenarios.find((s) => s.label === "low")!.value;
  const base = projection.scenarios.find((s) => s.label === "base")!.value;
  const high = projection.scenarios.find((s) => s.label === "high")!.value;
  const anchor = projection.anchorPrice;

  const lo = Math.min(low, anchor);
  const hi = Math.max(high, anchor);
  const span = hi - lo || 1;
  const pct = (v: number) => ((v - lo) / span) * 100;

  return (
    <div className="select-none">
      <div className="mb-6 flex items-end justify-between gap-3">
        <Scenario label="Low" value={low} unit={projection.unit} tone="text-rose-300" />
        <Scenario label="Base" value={base} unit={projection.unit} tone="text-slate-100" emphasize />
        <Scenario label="High" value={high} unit={projection.unit} tone="text-emerald-300" align="right" />
      </div>

      <div className="relative h-3 w-full rounded-full bg-slate-800">
        {/* low→high range fill */}
        <div
          className="absolute top-0 h-3 rounded-full bg-gradient-to-r from-rose-500/50 via-accent/50 to-emerald-500/50"
          style={{ left: `${pct(low)}%`, width: `${Math.max(pct(high) - pct(low), 2)}%` }}
        />
        {/* base marker */}
        <Marker pos={pct(base)} className="bg-accent" title={`Base ${formatNumber(base)}`} />
        {/* anchor (current) marker */}
        <Marker pos={pct(anchor)} className="bg-slate-300" title={`Current ${formatNumber(anchor)}`} hollow />
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
        <span>{formatNumber(lo)}</span>
        <span className="flex items-center gap-3">
          <LegendDot className="bg-accent" label="Base" />
          <LegendDot className="bg-slate-300" label={`Current (${formatNumber(anchor)} ${projection.unit})`} hollow />
        </span>
        <span>{formatNumber(hi)}</span>
      </div>
    </div>
  );
}

function Scenario({
  label,
  value,
  unit,
  tone,
  emphasize,
  align = "left",
}: {
  label: string;
  value: number;
  unit: string;
  tone: string;
  emphasize?: boolean;
  align?: "left" | "right";
}) {
  return (
    <div className={align === "right" ? "text-right" : ""}>
      <div className="label">{label}</div>
      <div className={`${emphasize ? "text-2xl" : "text-lg"} font-semibold tabular-nums ${tone}`}>
        {formatNumber(value)}
      </div>
      <div className="text-[11px] text-slate-500">{unit}</div>
    </div>
  );
}

function Marker({ pos, className, title, hollow }: { pos: number; className: string; title: string; hollow?: boolean }) {
  return (
    <div
      className={`absolute -top-1 h-5 w-1.5 -translate-x-1/2 rounded-full ${hollow ? "ring-2 ring-slate-300 bg-ink" : className}`}
      style={{ left: `${pos}%` }}
      title={title}
    />
  );
}

function LegendDot({ className, label, hollow }: { className: string; label: string; hollow?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`h-2 w-2 rounded-full ${hollow ? "ring-1 ring-slate-300" : className}`} />
      {label}
    </span>
  );
}
