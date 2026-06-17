// =============================================================================
// Client-side CSV export of the current dashboard view (nice-to-have).
// Flattens the loaded panels into a single CSV the consultant can share.
// =============================================================================

import type {
  PriceSeries,
  CropYieldEstimate,
  PriceProjection,
  Publication,
  DashboardFilters,
} from "./types";
import { commodityLabel, regionLabel } from "./domain";

function csvCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function row(cells: unknown[]): string {
  return cells.map(csvCell).join(",");
}

export interface ExportPayload {
  filters: DashboardFilters;
  price: PriceSeries | null;
  yield: CropYieldEstimate | null;
  projection: PriceProjection | null;
  publications: Publication[] | null;
}

export function buildCsv(p: ExportPayload): string {
  const lines: string[] = [];
  lines.push(row(["Commodity Intelligence Dashboard — exported view"]));
  lines.push(row(["Generated", new Date().toISOString()]));
  lines.push(
    row([
      "Filters",
      `Commodity=${commodityLabel(p.filters.commodity)}`,
      `Region=${regionLabel(p.filters.region)}`,
      `Horizon=${p.filters.horizon}mo`,
      p.filters.query ? `Search="${p.filters.query}"` : "",
    ]),
  );
  lines.push("");

  if (p.price) {
    lines.push(row(["MARKET CONDITIONS"]));
    lines.push(row(["Spot", p.price.spot, p.price.unit, "Source", p.price.source.name, p.price.source.isSample ? "SAMPLE" : "LIVE"]));
    lines.push(row(["Change", p.price.change.absolute, `${p.price.change.percent}%`]));
    lines.push(row(["Signal", "Value", "Trend", "Sentiment"]));
    for (const s of p.price.signals) lines.push(row([s.label, s.value, s.trend ?? "", s.sentiment ?? ""]));
    lines.push("");
    lines.push(row(["Price history (date, value)"]));
    for (const pt of p.price.history) lines.push(row([pt.date, pt.value]));
    lines.push("");
  }

  if (p.yield) {
    lines.push(row(["HARVEST & YIELD"]));
    lines.push(row(["Marketing year", p.yield.marketingYear]));
    lines.push(row(["Crop stage", p.yield.cropStage, p.yield.stageProgressPct != null ? `${p.yield.stageProgressPct}%` : ""]));
    lines.push(row(["Planted area (Mn ha)", p.yield.plantedAreaMnHa ?? ""]));
    lines.push(row(["Harvested area (Mn ha)", p.yield.harvestedAreaMnHa ?? ""]));
    lines.push(row(["Yield", p.yield.yield.value, p.yield.yield.unit, `vsPY ${p.yield.yield.vsPriorYearPct}%`, `vs5yr ${p.yield.yield.vsFiveYearAvgPct}%`]));
    for (const w of p.yield.weatherRisks) lines.push(row(["Weather risk", w.label, w.severity]));
    lines.push(row(["Source", p.yield.source.name, p.yield.source.isSample ? "SAMPLE" : "LIVE"]));
    lines.push("");
  }

  if (p.projection) {
    lines.push(row(["PRICE PROJECTION", `${p.projection.horizonMonths} months`, `target ${p.projection.targetDate}`]));
    lines.push(row(["Anchor price", p.projection.anchorPrice, p.projection.unit]));
    lines.push(row(["Scenario", "Value"]));
    for (const s of p.projection.scenarios) lines.push(row([s.label, s.value]));
    lines.push(row(["Confidence", p.projection.confidence]));
    for (const d of p.projection.drivers) lines.push(row(["Driver", d.label, d.direction, d.weight ?? ""]));
    for (const a of p.projection.assumptions) lines.push(row(["Assumption", a]));
    lines.push(row(["Disclaimer", p.projection.disclaimer]));
    lines.push(row(["Source", p.projection.source.name, p.projection.source.isSample ? "SAMPLE" : "LIVE"]));
    lines.push("");
  }

  if (p.publications && p.publications.length) {
    lines.push(row(["PUBLICATIONS"]));
    lines.push(row(["Date", "Title", "Source", "Summary", "URL"]));
    for (const pub of p.publications) lines.push(row([pub.publishedAt, pub.title, pub.source, pub.summary, pub.url]));
  }

  return lines.join("\n");
}

export function downloadCsv(payload: ExportPayload): void {
  const csv = buildCsv(payload);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `commodity-intel_${payload.filters.commodity}_${payload.filters.region}_${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
