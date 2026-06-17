"use client";

import { useMemo } from "react";
import type { CommodityId, RegionId, HorizonMonths, DashboardFilters } from "@/lib/types";
import { COMMODITIES, REGIONS, HORIZONS } from "@/lib/domain";

interface FilterBarProps {
  filters: DashboardFilters;
  onChange: (patch: Partial<DashboardFilters>) => void;
  onReset: () => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  exportDisabled?: boolean;
}

export function FilterBar({ filters, onChange, onReset, onExportCsv, onExportPdf, exportDisabled }: FilterBarProps) {
  // Group regions into top-level + drill-down children for the selector.
  const regionGroups = useMemo(() => {
    const tops = REGIONS.filter((r) => !r.parent);
    return tops.map((top) => ({
      ...top,
      children: REGIONS.filter((r) => r.parent === top.id),
    }));
  }, []);

  return (
    <div className="sticky top-0 z-20 border-b border-slate-800 bg-ink/90 backdrop-blur">
      <div className="mx-auto max-w-[1500px] space-y-3 px-4 py-3">
        {/* Row 1: title + search + exports */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-2">
            <h1 className="text-base font-semibold tracking-tight text-slate-100">Commodity Intelligence Dashboard</h1>
            <p className="text-[11px] text-slate-500">Market conditions · harvest & yield · price outlook · publications</p>
          </div>

          <div className="relative ml-auto min-w-[200px] flex-1 sm:max-w-xs">
            <input
              type="search"
              value={filters.query}
              onChange={(e) => onChange({ query: e.target.value })}
              placeholder="Search commodities, regions, publications…"
              aria-label="Free-text search"
              className="w-full rounded-md border border-slate-700 bg-ink-soft px-3 py-1.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onExportCsv}
              disabled={exportDisabled}
              className="chip hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
              title="Export current view as CSV"
            >
              ⬇ CSV
            </button>
            <button
              type="button"
              onClick={onExportPdf}
              disabled={exportDisabled}
              className="chip hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
              title="Export / print current view as PDF"
            >
              ⬇ PDF
            </button>
            <button
              type="button"
              onClick={onReset}
              className="chip hover:border-slate-500"
              title="Reset filters to defaults"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Row 2: commodity */}
        <FilterRow label="Commodity">
          {COMMODITIES.map((c) => (
            <Chip
              key={c.id}
              active={filters.commodity === c.id}
              onClick={() => onChange({ commodity: c.id as CommodityId })}
            >
              {c.label}
            </Chip>
          ))}
        </FilterRow>

        {/* Row 3: region (with drill-down children) */}
        <FilterRow label="Region">
          {regionGroups.map((g) => (
            <span key={g.id} className="inline-flex items-center gap-1">
              <Chip active={filters.region === g.id} onClick={() => onChange({ region: g.id as RegionId })}>
                {g.label}
              </Chip>
              {g.children.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900/40 px-1 py-0.5">
                  {g.children.map((child) => (
                    <Chip
                      key={child.id}
                      small
                      active={filters.region === child.id}
                      onClick={() => onChange({ region: child.id as RegionId })}
                    >
                      {child.label}
                    </Chip>
                  ))}
                </span>
              )}
            </span>
          ))}
        </FilterRow>

        {/* Row 4: horizon */}
        <FilterRow label="Horizon">
          <div className="inline-flex overflow-hidden rounded-md border border-slate-700">
            {HORIZONS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => onChange({ horizon: h as HorizonMonths })}
                className={`px-3 py-1 text-xs font-medium transition ${
                  filters.horizon === h ? "bg-accent/20 text-accent" : "bg-ink-soft text-slate-400 hover:text-slate-200"
                }`}
                aria-pressed={filters.horizon === h}
              >
                {h} mo
              </button>
            ))}
          </div>
        </FilterRow>
      </div>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="label w-16 shrink-0">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5">{children}</div>
    </div>
  );
}

function Chip({
  active,
  small,
  onClick,
  children,
}: {
  active: boolean;
  small?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`chip ${small ? "px-1.5 py-0.5 text-[11px]" : ""} ${active ? "chip-active" : "hover:border-slate-500"}`}
    >
      {children}
    </button>
  );
}
