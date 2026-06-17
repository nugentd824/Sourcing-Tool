"use client";

import { useMemo } from "react";
import { useFilters } from "@/hooks/useFilters";
import { useResource } from "@/hooks/useResource";
import { FilterBar } from "@/components/FilterBar";
import { MarketConditionsPanel } from "@/components/panels/MarketConditionsPanel";
import { HarvestYieldPanel } from "@/components/panels/HarvestYieldPanel";
import { PriceProjectionPanel } from "@/components/panels/PriceProjectionPanel";
import { PublicationsPanel } from "@/components/panels/PublicationsPanel";
import { downloadCsv } from "@/lib/exportCsv";
import { commodityLabel, regionLabel } from "@/lib/domain";
import type { PriceSeries, CropYieldEstimate, PriceProjection, Publication } from "@/lib/types";

function buildQuery(commodity: string, region: string, horizon: number, q: string): string {
  const params = new URLSearchParams({ commodity, region, horizon: String(horizon) });
  if (q) params.set("q", q);
  return params.toString();
}

export default function DashboardPage() {
  const { filters, update, reset, hydrated } = useFilters();

  // One query string drives all panels; each route consumes what it needs.
  const qs = buildQuery(filters.commodity, filters.region, filters.horizon, filters.query);

  // Fetch all four resources at the page level so the export can see them and
  // so panels stay purely presentational.
  const price = useResource<PriceSeries>(hydrated ? `/api/prices?${qs}` : null);
  const yieldState = useResource<CropYieldEstimate>(hydrated ? `/api/yield?${qs}` : null);
  const projection = useResource<PriceProjection>(hydrated ? `/api/projection?${qs}` : null);
  const publications = useResource<Publication[]>(hydrated ? `/api/publications?${qs}` : null);

  const anySample =
    price.isSample || yieldState.isSample || projection.isSample || publications.isSample;

  const exportDisabled = !price.data && !yieldState.data && !projection.data && !(publications.data?.length);

  const handleExportCsv = () => {
    downloadCsv({
      filters,
      price: price.data,
      yield: yieldState.data,
      projection: projection.data,
      publications: publications.data,
    });
  };

  const handleExportPdf = () => window.print();

  const headline = useMemo(
    () => `${commodityLabel(filters.commodity)} · ${regionLabel(filters.region)}`,
    [filters.commodity, filters.region],
  );

  return (
    <main className="min-h-screen pb-12">
      <FilterBar
        filters={filters}
        onChange={update}
        onReset={reset}
        onExportCsv={handleExportCsv}
        onExportPdf={handleExportPdf}
        exportDisabled={exportDisabled}
      />

      <div className="mx-auto max-w-[1500px] px-4 pt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-100">{headline}</h2>
          <span className="text-xs text-slate-500">{filters.horizon}-month outlook</span>
        </div>

        {anySample && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-200">
            <span className="mt-0.5" aria-hidden>
              ⚠️
            </span>
            <p>
              <span className="font-semibold">Showing illustrative sample data.</span> One or more panels are not yet
              wired to a live source. Figures are for demonstration only — see the README to connect USDA, FAO, World
              Bank and other providers. Price projections are decision-support estimates, not financial advice.
            </p>
          </div>
        )}

        {/* Responsive analyst grid: panels left, publications feed spans full height on the right at lg+. */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <MarketConditionsPanel state={price} />
          </div>
          <PublicationsPanel state={publications} />

          <HarvestYieldPanel state={yieldState} />
          <div className="lg:col-span-1">
            <PriceProjectionPanel state={projection} />
          </div>
        </div>

        <footer className="mt-8 border-t border-slate-800 pt-4 text-[11px] leading-relaxed text-slate-600">
          <p>
            Commodity Intelligence Dashboard — a decision-support tool for sourcing analysis. Every panel attributes its
            source and an &ldquo;as of&rdquo; timestamp. Price projections are scenario-based estimates and{" "}
            <span className="font-semibold text-slate-500">not financial, investment, or trading advice</span>. Verify
            against licensed sources and respect each provider&apos;s terms before any commercial decision.
          </p>
        </footer>
      </div>
    </main>
  );
}
