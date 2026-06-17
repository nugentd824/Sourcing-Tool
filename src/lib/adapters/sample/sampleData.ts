// =============================================================================
// Sample data set — realistic, CLEARLY-LABELED illustrative figures.
//
// !!! NONE OF THESE NUMBERS ARE REAL MARKET DATA. !!!
// They exist so every panel renders end-to-end before live feeds are wired in.
// Curated detail is provided for the showcase combinations below; any other
// commodity × region falls back to plausible generated values.
//
//   Showcase combos:
//     - corn      × south-america   (primary)
//     - soybeans  × brazil
//     - wheat     × black-sea
// =============================================================================

import type {
  CommodityId,
  RegionId,
  HorizonMonths,
  PriceSeries,
  CropYieldEstimate,
  PriceProjection,
  Publication,
  SupplyDemandSignal,
  ProjectionDriver,
  WeatherRisk,
} from "../../types";
import { commodityMeta, regionLabel, commodityLabel, regionLineage } from "../../domain";
import { buildHistory, hashSeed, makeRng, round, isoDaysAgo, isoMonthsAgo } from "./seed";

export const SAMPLE_AS_OF = new Date().toISOString();

// Ballpark base price levels per commodity in their display unit. Illustrative.
const BASE_PRICE: Record<CommodityId, number> = {
  corn: 4.55,
  wheat: 6.05,
  soybeans: 11.6,
  "soybean-oil": 46,
  "palm-oil": 955,
  coffee: 232,
  cocoa: 7900,
  sugar: 20.4,
  rice: 16.2,
};

interface Curated {
  spotBias?: number; // multiplier on base price
  signals: SupplyDemandSignal[];
  marketSummary: string;
  yield: Partial<CropYieldEstimate> & {
    cropStage: string;
    marketingYear: string;
    yieldValue: number;
    yieldUnit: string;
    vsPriorYearPct: number;
    vsFiveYearAvgPct: number;
    weatherRisks: WeatherRisk[];
    yieldSummary: string;
  };
  drivers: ProjectionDriver[];
  assumptions: string[];
}

const CURATED: Partial<Record<string, Curated>> = {
  "corn|south-america": {
    spotBias: 1.0,
    signals: [
      { label: "Stocks-to-use ratio", value: "9.8%", trend: "down", sentiment: "bullish", note: "Tightest in three seasons" },
      { label: "Export pace (YoY)", value: "+6.2%", trend: "up", sentiment: "bullish", note: "Brazil safrinha shipments strong" },
      { label: "Ending stocks", value: "23.1 Mmt", trend: "down", sentiment: "bullish" },
      { label: "Demand (feed + ethanol)", value: "Firm", trend: "flat", sentiment: "neutral" },
    ],
    marketSummary:
      "South American corn is trading firm as a tighter stocks-to-use ratio and brisk Brazilian safrinha export pace offset adequate Argentine supply. Prices are sensitive to late-season weather and the pace of the second-crop harvest.",
    yield: {
      cropStage: "Safrinha (second crop) filling / early harvest",
      stageProgressPct: 42,
      marketingYear: "2025/26",
      plantedAreaMnHa: 22.3,
      harvestedAreaMnHa: 9.4,
      yieldValue: 5.7,
      yieldUnit: "mt/ha",
      vsPriorYearPct: 2.4,
      vsFiveYearAvgPct: 4.1,
      productionMnMt: 129,
      conditionRatings: [
        { label: "Good/Excellent", pct: 58 },
        { label: "Fair", pct: 30 },
        { label: "Poor/Very poor", pct: 12 },
      ],
      weatherRisks: [
        { label: "Dryness risk in central Brazil (Mato Grosso)", severity: "moderate", note: "Below-normal rainfall could clip safrinha potential" },
        { label: "Early frost risk in southern Brazil", severity: "low", note: "Monitor late-season cold fronts" },
      ],
      yieldSummary:
        "The Brazilian safrinha crop is the swing factor. Conditions are broadly favorable with good/excellent ratings near 58%, but a drier pattern across the center-west during grain fill is the key downside risk. Argentine yields are tracking modestly above the five-year average.",
    },
    drivers: [
      { label: "Brazil safrinha weather (grain-fill rainfall)", direction: "mixed", weight: "primary", note: "Largest source of yield uncertainty" },
      { label: "Tight stocks-to-use ratio", direction: "bullish", weight: "primary" },
      { label: "Strong export pace / competitive FOB", direction: "bullish", weight: "secondary" },
      { label: "Ample global feed-grain substitutes", direction: "bearish", weight: "secondary" },
      { label: "Currency (BRL/ARS) swings on FOB competitiveness", direction: "mixed", weight: "secondary" },
    ],
    assumptions: [
      "Brazilian safrinha harvest proceeds without major weather disruption",
      "No new export restrictions in Argentina or Brazil",
      "USD/BRL remains within its recent range",
      "Chinese and feed demand hold near current pace",
    ],
  },
  "soybeans|brazil": {
    spotBias: 0.99,
    signals: [
      { label: "Stocks-to-use ratio", value: "24.6%", trend: "up", sentiment: "bearish", note: "Record Brazilian crop weighs" },
      { label: "Export pace (YoY)", value: "+3.1%", trend: "up", sentiment: "neutral" },
      { label: "Crush margins", value: "Healthy", trend: "flat", sentiment: "neutral" },
      { label: "Ending stocks", value: "38.0 Mmt", trend: "up", sentiment: "bearish" },
    ],
    marketSummary:
      "Brazilian soybeans are pressured by a large harvest and comfortable global stocks-to-use. Strong crush demand and steady Chinese buying provide a floor, but the balance sheet is heavy versus recent years.",
    yield: {
      cropStage: "Harvest complete / post-harvest logistics",
      stageProgressPct: 98,
      marketingYear: "2025/26",
      plantedAreaMnHa: 47.5,
      harvestedAreaMnHa: 46.6,
      yieldValue: 3.55,
      yieldUnit: "mt/ha",
      vsPriorYearPct: 5.0,
      vsFiveYearAvgPct: 6.8,
      productionMnMt: 169,
      conditionRatings: [
        { label: "Good/Excellent", pct: 66 },
        { label: "Fair", pct: 26 },
        { label: "Poor/Very poor", pct: 8 },
      ],
      weatherRisks: [
        { label: "Logistics / port congestion", severity: "moderate", note: "Heavy harvest straining export infrastructure" },
        { label: "La Niña-neutral pattern", severity: "low" },
      ],
      yieldSummary:
        "A record or near-record Brazilian soybean crop has been harvested with yields well above the five-year average. The story has shifted from production risk to logistics and demand absorption of the large supply.",
    },
    drivers: [
      { label: "Record Brazilian production", direction: "bearish", weight: "primary" },
      { label: "Chinese import demand", direction: "bullish", weight: "primary" },
      { label: "Crush demand for meal/oil", direction: "bullish", weight: "secondary" },
      { label: "US new-crop planting outlook", direction: "mixed", weight: "secondary" },
    ],
    assumptions: [
      "No disruption to Brazilian export logistics beyond seasonal norms",
      "Chinese demand remains steady",
      "US new-crop weather develops normally",
    ],
  },
  "wheat|black-sea": {
    spotBias: 1.0,
    signals: [
      { label: "Stocks-to-use ratio", value: "31.2%", trend: "flat", sentiment: "neutral" },
      { label: "Export pace (YoY)", value: "-4.5%", trend: "down", sentiment: "bullish", note: "Slower Russian shipments" },
      { label: "FOB competitiveness", value: "Aggressive", trend: "flat", sentiment: "bearish" },
      { label: "Ending stocks", value: "Tightening", trend: "down", sentiment: "bullish" },
    ],
    marketSummary:
      "Black Sea wheat remains the global price-setter on aggressive FOB offers. The market is balancing a large Russian exportable surplus against weather risk to the new crop and geopolitical headlines that can move freight and flows quickly.",
    yield: {
      cropStage: "Winter wheat — heading / grain fill",
      stageProgressPct: 55,
      marketingYear: "2025/26",
      plantedAreaMnHa: 30.1,
      harvestedAreaMnHa: 0,
      yieldValue: 3.1,
      yieldUnit: "mt/ha",
      vsPriorYearPct: -1.8,
      vsFiveYearAvgPct: 1.2,
      productionMnMt: 92,
      conditionRatings: [
        { label: "Good/Excellent", pct: 49 },
        { label: "Fair", pct: 36 },
        { label: "Poor/Very poor", pct: 15 },
      ],
      weatherRisks: [
        { label: "Spring dryness in southern Russia", severity: "high", note: "Key wheat belt below normal soil moisture" },
        { label: "Frost risk during heading", severity: "moderate" },
      ],
      yieldSummary:
        "The new-crop winter wheat is in a critical grain-fill window with elevated dryness risk across the southern Russian belt. Conditions are mixed and slightly below the prior year, keeping the market attentive to rainfall over the next 4–6 weeks.",
    },
    drivers: [
      { label: "Russian new-crop weather (dryness)", direction: "bullish", weight: "primary" },
      { label: "Large exportable surplus / aggressive FOB", direction: "bearish", weight: "primary" },
      { label: "Geopolitical / freight risk", direction: "mixed", weight: "secondary" },
      { label: "Competing EU and Australian supply", direction: "bearish", weight: "secondary" },
    ],
    assumptions: [
      "No escalation materially disrupting Black Sea export corridors",
      "Russian export policy (taxes/quotas) unchanged",
      "Normal-to-slightly-dry weather across the southern belt",
    ],
  },
};

function curatedKey(commodity: CommodityId, region: RegionId): string {
  return `${commodity}|${region}`;
}

function genericCurated(commodity: CommodityId, region: RegionId): Curated {
  const seed = hashSeed(curatedKey(commodity, region));
  const rng = makeRng(seed);
  const s2u = round(8 + rng() * 28, 1);
  const exportPace = round((rng() - 0.5) * 16, 1);
  return {
    spotBias: 0.96 + rng() * 0.08,
    signals: [
      { label: "Stocks-to-use ratio", value: `${s2u}%`, trend: s2u < 15 ? "down" : "flat", sentiment: s2u < 15 ? "bullish" : "neutral" },
      { label: "Export pace (YoY)", value: `${exportPace > 0 ? "+" : ""}${exportPace}%`, trend: exportPace > 0 ? "up" : "down", sentiment: exportPace > 0 ? "bullish" : "bearish" },
      { label: "Ending stocks", value: rng() > 0.5 ? "Building" : "Drawing down", trend: rng() > 0.5 ? "up" : "down", sentiment: "neutral" },
    ],
    marketSummary: `${commodityLabel(commodity)} in ${regionLabel(region)} is trading on the balance between supply availability and export demand. This is generated sample data for a combination without curated detail — wire a live source for production figures.`,
    yield: {
      cropStage: "In-season (sample)",
      stageProgressPct: Math.round(rng() * 100),
      marketingYear: "2025/26",
      plantedAreaMnHa: round(5 + rng() * 30, 1),
      harvestedAreaMnHa: round(rng() * 25, 1),
      yieldValue: round(2 + rng() * 4, 2),
      yieldUnit: "mt/ha",
      vsPriorYearPct: round((rng() - 0.5) * 10, 1),
      vsFiveYearAvgPct: round((rng() - 0.5) * 12, 1),
      productionMnMt: round(10 + rng() * 120, 0),
      conditionRatings: [
        { label: "Good/Excellent", pct: 50 + Math.round(rng() * 15) },
        { label: "Fair", pct: 25 },
        { label: "Poor/Very poor", pct: 10 + Math.round(rng() * 10) },
      ],
      weatherRisks: [
        { label: "Seasonal weather variability (sample)", severity: rng() > 0.6 ? "moderate" : "low" },
      ],
      yieldSummary: `Generated sample yield outlook for ${commodityLabel(commodity)} × ${regionLabel(region)}. Replace with a live USDA / FAO / regional source.`,
    },
    drivers: [
      { label: "Weather in the key growing belt", direction: "mixed", weight: "primary" },
      { label: "Export demand", direction: "bullish", weight: "secondary" },
      { label: "Competing global supply", direction: "bearish", weight: "secondary" },
    ],
    assumptions: [
      "No major weather disruption beyond seasonal norms",
      "Trade flows and policy unchanged",
      "Currency within recent ranges",
    ],
  };
}

function getCurated(commodity: CommodityId, region: RegionId): Curated {
  return CURATED[curatedKey(commodity, region)] ?? genericCurated(commodity, region);
}

// --- builders for each data type -------------------------------------------

export function samplePriceSeries(commodity: CommodityId, region: RegionId): PriceSeries {
  const meta = commodityMeta(commodity)!;
  const curated = getCurated(commodity, region);
  const seed = hashSeed(`price|${commodity}|${region}`);
  const base = round(BASE_PRICE[commodity] * (curated.spotBias ?? 1), 2);
  const history = buildHistory(base, seed, 12, commodity === "cocoa" ? 0.06 : 0.04);
  const latest = history[history.length - 1].value;
  const prev = history[history.length - 2].value;
  const change = { absolute: round(latest - prev, 2), percent: round(((latest - prev) / prev) * 100, 2) };
  const rng = makeRng(seed);
  return {
    commodity,
    region,
    unit: meta.unit,
    currency: meta.currency,
    spot: latest,
    futures: round(latest * (1 + (rng() - 0.4) * 0.02), 2),
    futuresContract: meta.exchange ? `${meta.exchange} nearby` : undefined,
    change,
    history,
    signals: curated.signals,
    summary: curated.marketSummary,
    source: {
      name: "Sample data set",
      providerId: "sample",
      asOf: SAMPLE_AS_OF,
      isSample: true,
      license: "Illustrative only — not real market data.",
    },
  };
}

export function sampleYieldEstimate(commodity: CommodityId, region: RegionId): CropYieldEstimate {
  const c = getCurated(commodity, region).yield;
  return {
    commodity,
    region,
    marketingYear: c.marketingYear,
    cropStage: c.cropStage,
    stageProgressPct: c.stageProgressPct,
    plantedAreaMnHa: c.plantedAreaMnHa,
    harvestedAreaMnHa: c.harvestedAreaMnHa,
    yield: {
      value: c.yieldValue,
      unit: c.yieldUnit,
      vsPriorYearPct: c.vsPriorYearPct,
      vsFiveYearAvgPct: c.vsFiveYearAvgPct,
    },
    productionMnMt: c.productionMnMt,
    conditionRatings: c.conditionRatings,
    weatherRisks: c.weatherRisks,
    summary: c.yieldSummary,
    confidence: "medium",
    source: {
      name: "Sample data set",
      providerId: "sample",
      asOf: SAMPLE_AS_OF,
      isSample: true,
      license: "Illustrative only — not real crop data.",
    },
  };
}

export function sampleProjection(
  commodity: CommodityId,
  region: RegionId,
  horizonMonths: HorizonMonths,
): PriceProjection {
  const meta = commodityMeta(commodity)!;
  const curated = getCurated(commodity, region);
  const series = samplePriceSeries(commodity, region);
  const anchor = series.spot;
  // Wider bands for longer horizons.
  const spread = 0.03 + horizonMonths * 0.012;
  // Net directional tilt from the curated drivers.
  const tilt =
    curated.drivers.reduce((acc, d) => acc + (d.direction === "bullish" ? 1 : d.direction === "bearish" ? -1 : 0) * (d.weight === "primary" ? 2 : 1), 0) /
    (curated.drivers.length * 2);
  const baseProjected = round(anchor * (1 + tilt * 0.05 * (horizonMonths / 3)), 2);
  const targetDate = isoMonthsAgo(-horizonMonths);
  const confidence: PriceProjection["confidence"] = horizonMonths <= 3 ? "medium" : horizonMonths <= 6 ? "low" : "low";
  return {
    commodity,
    region,
    horizonMonths,
    unit: meta.unit,
    currency: meta.currency,
    anchorPrice: anchor,
    targetDate,
    scenarios: [
      { label: "low", value: round(baseProjected * (1 - spread), 2), probability: 0.25 },
      { label: "base", value: baseProjected, probability: 0.5 },
      { label: "high", value: round(baseProjected * (1 + spread), 2), probability: 0.25 },
    ],
    drivers: curated.drivers,
    assumptions: curated.assumptions,
    confidence,
    disclaimer:
      "Scenario-based, decision-support estimate only. NOT financial or trading advice and NOT a guarantee of future prices. Derived from illustrative sample data and the stated assumptions; verify against licensed sources before any commercial decision.",
    source: {
      name: "Sample scenario model",
      providerId: "sample",
      asOf: SAMPLE_AS_OF,
      isSample: true,
      license: "Illustrative only.",
    },
  };
}

// --- publications -----------------------------------------------------------

interface RawPub {
  title: string;
  source: string;
  daysAgo: number;
  summary: string;
  url: string;
  commodities: CommodityId[];
  regions: RegionId[];
  kind: Publication["kind"];
}

const RAW_PUBLICATIONS: RawPub[] = [
  {
    title: "WASDE: Global corn ending stocks trimmed on stronger exports",
    source: "USDA WASDE",
    daysAgo: 2,
    summary: "Monthly world supply & demand estimates lower global corn carryout as South American export pace accelerates.",
    url: "https://www.usda.gov/oce/commodity/wasde",
    commodities: ["corn"],
    regions: ["global", "south-america", "north-america"],
    kind: "report",
  },
  {
    title: "Brazil safrinha corn harvest advances amid mixed center-west rainfall",
    source: "CONAB",
    daysAgo: 4,
    summary: "Brazil's crop agency reports second-crop progress with regional variability in Mato Grosso and Goiás.",
    url: "https://www.conab.gov.br/",
    commodities: ["corn"],
    regions: ["brazil", "south-america"],
    kind: "report",
  },
  {
    title: "GAIN attaché: Argentina corn outlook steady, export taxes in focus",
    source: "USDA FAS GAIN",
    daysAgo: 6,
    summary: "Attaché report covers Argentine production, logistics and policy developments affecting exportable supplies.",
    url: "https://fas.usda.gov/data",
    commodities: ["corn", "wheat", "soybeans"],
    regions: ["argentina", "south-america"],
    kind: "report",
  },
  {
    title: "AMIS Market Monitor: grains markets balance weather risk and ample supply",
    source: "FAO AMIS",
    daysAgo: 8,
    summary: "Monthly monitor reviews price movements and balance-sheet changes across major grains and oilseeds.",
    url: "https://www.amis-outlook.org/amis-monitoring",
    commodities: ["corn", "wheat", "soybeans", "rice"],
    regions: ["global"],
    kind: "report",
  },
  {
    title: "World Bank Pink Sheet: monthly commodity price update",
    source: "World Bank",
    daysAgo: 11,
    summary: "Free monthly nominal commodity price series across energy, agriculture, fertilizers and metals.",
    url: "https://www.worldbank.org/en/research/commodity-markets",
    commodities: ["corn", "wheat", "soybeans", "soybean-oil", "palm-oil", "coffee", "cocoa", "sugar", "rice"],
    regions: ["global"],
    kind: "data-release",
  },
  {
    title: "Record Brazilian soybean crop pressures global oilseed balance",
    source: "Reuters Agriculture",
    daysAgo: 3,
    summary: "Analysts weigh how a large harvest and crush demand interact as logistics strain export channels.",
    url: "https://www.reuters.com/markets/commodities/",
    commodities: ["soybeans", "soybean-oil"],
    regions: ["brazil", "south-america"],
    kind: "article",
  },
  {
    title: "Rosario Grain Exchange revises Argentine soybean estimate",
    source: "Bolsa de Comercio de Rosario",
    daysAgo: 9,
    summary: "Weekly estimate update from the Rosario exchange covering yields and harvested area.",
    url: "https://www.bcr.com.ar/",
    commodities: ["soybeans", "corn"],
    regions: ["argentina", "south-america"],
    kind: "data-release",
  },
  {
    title: "IGC Grain Market Report: world wheat trade outlook nudged lower",
    source: "International Grains Council",
    daysAgo: 5,
    summary: "Monthly report updates supply, demand and trade forecasts for grains and oilseeds.",
    url: "https://www.igc.int/en/gmr_summary.aspx",
    commodities: ["wheat", "corn"],
    regions: ["global", "black-sea", "eu"],
    kind: "report",
  },
  {
    title: "Black Sea wheat: dryness in southern Russia keeps market on edge",
    source: "AgriCensus",
    daysAgo: 1,
    summary: "Trade press coverage of new-crop conditions and aggressive FOB offers from the region.",
    url: "https://www.agricensus.com/",
    commodities: ["wheat"],
    regions: ["black-sea"],
    kind: "article",
  },
  {
    title: "EU MARS crop bulletin: winter cereals conditions update",
    source: "EU MARS",
    daysAgo: 7,
    summary: "EU crop-monitoring bulletin reviews yield forecasts and agro-meteorological conditions.",
    url: "https://joint-research-centre.ec.europa.eu/monitoring-agricultural-resources-mars_en",
    commodities: ["wheat", "corn"],
    regions: ["eu"],
    kind: "report",
  },
  {
    title: "Palm oil: Southeast Asia output recovery vs. biodiesel demand",
    source: "Fastmarkets",
    daysAgo: 10,
    summary: "Subscription analysis of Malaysian/Indonesian production trends and policy-driven demand.",
    url: "https://www.fastmarkets.com/",
    commodities: ["palm-oil", "soybean-oil"],
    regions: ["southeast-asia"],
    kind: "forecast",
  },
  {
    title: "Cocoa: West Africa main-crop arrivals and structural deficit watch",
    source: "ICCO / trade press",
    daysAgo: 6,
    summary: "Coverage of Ivory Coast and Ghana arrivals against a multi-season supply deficit backdrop.",
    url: "https://www.icco.org/",
    commodities: ["cocoa"],
    regions: ["west-africa"],
    kind: "article",
  },
  {
    title: "Coffee: Brazil arabica frost season risk premium in focus",
    source: "Reuters Agriculture",
    daysAgo: 12,
    summary: "Market notes on Brazilian arabica weather risk and global robusta tightness.",
    url: "https://www.reuters.com/markets/commodities/",
    commodities: ["coffee"],
    regions: ["brazil", "south-america"],
    kind: "article",
  },
  {
    title: "NASS Crop Progress: US planting pace and condition ratings",
    source: "USDA NASS",
    daysAgo: 4,
    summary: "Weekly US crop progress and condition ratings for corn, soybeans and wheat.",
    url: "https://quickstats.nass.usda.gov/",
    commodities: ["corn", "soybeans", "wheat"],
    regions: ["north-america"],
    kind: "data-release",
  },
  {
    title: "Sugar: Center-South Brazil crush and ethanol parity update",
    source: "Czarnikow / trade press",
    daysAgo: 8,
    summary: "Analysis of cane crush pace and the sugar-vs-ethanol production mix in Brazil.",
    url: "https://www.czarnikow.com/",
    commodities: ["sugar"],
    regions: ["brazil", "south-america"],
    kind: "article",
  },
];

export function samplePublications(): Publication[] {
  return RAW_PUBLICATIONS.map((p, i) => ({
    id: `sample-pub-${i}`,
    title: p.title,
    source: p.source,
    publishedAt: isoDaysAgo(p.daysAgo),
    summary: p.summary,
    url: p.url,
    commodities: p.commodities,
    regions: p.regions,
    kind: p.kind,
    isSample: true,
  }));
}

/** Filters + ranks sample publications for a commodity × region (+ free text). */
export function filterPublications(
  commodity: CommodityId,
  region: RegionId,
  query?: string,
  limit = 20,
): Publication[] {
  const regions = new Set(regionLineage(region));
  const q = (query ?? "").trim().toLowerCase();
  return samplePublications()
    .filter((p) => p.commodities.includes(commodity))
    .filter((p) => p.regions.some((r) => regions.has(r)) || p.regions.includes("global"))
    .filter((p) => {
      if (!q) return true;
      const haystack = `${p.title} ${p.source} ${p.summary} ${p.commodities.join(" ")} ${p.regions.join(" ")}`.toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, limit);
}
