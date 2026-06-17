"use client";

import type { SourceAttribution } from "@/lib/types";
import { formatAsOf } from "@/lib/format";

/** Prominent marker that a panel is showing illustrative sample data. */
export function SampleDataBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-amber-500/50 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 ${className}`}
      title="Illustrative sample data — not a live source. See README to wire real feeds."
    >
      ● Sample data
    </span>
  );
}

export function LiveDataBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-emerald-500/50 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 ${className}`}
    >
      ● Live
    </span>
  );
}

/** Source name + "as of" timestamp shown beneath every data point group. */
export function SourceBadge({ source, className = "" }: { source: SourceAttribution; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 ${className}`}>
      <span>
        Source:{" "}
        {source.url ? (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 underline decoration-dotted underline-offset-2 hover:text-accent"
          >
            {source.name}
          </a>
        ) : (
          <span className="text-slate-400">{source.name}</span>
        )}
      </span>
      <span aria-hidden>·</span>
      <span>As of {formatAsOf(source.asOf)}</span>
      {source.isSample && <SampleDataBadge className="ml-1" />}
    </div>
  );
}

const CONFIDENCE_STYLES: Record<string, string> = {
  high: "border-emerald-500/50 bg-emerald-500/15 text-emerald-300",
  medium: "border-amber-500/50 bg-amber-500/15 text-amber-300",
  low: "border-rose-500/50 bg-rose-500/15 text-rose-300",
};

export function ConfidenceBadge({ level }: { level: "low" | "medium" | "high" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${CONFIDENCE_STYLES[level]}`}
      title={`Confidence: ${level}`}
    >
      {level} confidence
    </span>
  );
}

const SENTIMENT_STYLES: Record<string, string> = {
  bullish: "text-emerald-400",
  bearish: "text-rose-400",
  neutral: "text-slate-400",
  mixed: "text-amber-400",
};

export function Sentiment({ value, children }: { value?: string; children: React.ReactNode }) {
  return <span className={SENTIMENT_STYLES[value ?? "neutral"] ?? "text-slate-400"}>{children}</span>;
}

export function TrendArrow({ trend }: { trend?: "up" | "down" | "flat" }) {
  if (trend === "up") return <span className="text-emerald-400">▲</span>;
  if (trend === "down") return <span className="text-rose-400">▼</span>;
  return <span className="text-slate-500">—</span>;
}
