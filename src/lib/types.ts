// =============================================================================
// Core domain types for the Commodity Intelligence Dashboard.
//
// These typed interfaces define the contract between the UI and the data
// layer. Providers (sample or real) implement the adapter interfaces in
// `src/lib/adapters/interfaces.ts` and MUST return data shaped like the
// structures below. Swapping a source must never require touching the UI.
// =============================================================================

/** Canonical commodity identifiers. */
export type CommodityId =
  | "corn"
  | "wheat"
  | "soybeans"
  | "soybean-oil"
  | "palm-oil"
  | "coffee"
  | "cocoa"
  | "sugar"
  | "rice";

/**
 * Growing-region identifiers, including drill-down children (e.g. Brazil and
 * Argentina under South America).
 */
export type RegionId =
  | "north-america"
  | "south-america"
  | "brazil"
  | "argentina"
  | "black-sea"
  | "eu"
  | "southeast-asia"
  | "west-africa"
  | "global";

/** Forward projection horizons, in months. */
export type HorizonMonths = 1 | 3 | 6 | 12;

/** Confidence band attached to estimates and projections. */
export type Confidence = "low" | "medium" | "high";

/** Where a datum came from + how recent it is. Shown next to every value. */
export interface SourceAttribution {
  /** Human-readable source name, e.g. "USDA WASDE". */
  name: string;
  /** Optional provider key used internally, e.g. "world-bank-pink-sheet". */
  providerId?: string;
  /** Canonical URL to the source material, when available. */
  url?: string;
  /** ISO timestamp of when the underlying data was published / observed. */
  asOf: string;
  /**
   * True when the value is illustrative sample data rather than a live feed.
   * The UI surfaces this prominently.
   */
  isSample: boolean;
  /** Optional licensing / redistribution note to respect source terms. */
  license?: string;
}

/** A single point in a time series. */
export interface PricePoint {
  /** ISO date (YYYY-MM-DD). */
  date: string;
  value: number;
}

/** Price history + current spot/futures snapshot for a commodity. */
export interface PriceSeries {
  commodity: CommodityId;
  region: RegionId;
  unit: string; // e.g. "USD/bu", "USD/mt", "USc/lb"
  currency: string; // e.g. "USD"
  /** Latest spot or nearby-futures price. */
  spot: number;
  /** Nearby futures contract price, if distinct from spot. */
  futures?: number;
  /** Active futures contract label, e.g. "CME ZC Jul-26". */
  futuresContract?: string;
  /** Absolute + percent change vs. prior observation. */
  change: { absolute: number; percent: number };
  /** Historical series, oldest → newest. Typically trailing 12 months. */
  history: PricePoint[];
  /** Key supply/demand signals for the at-a-glance read. */
  signals: SupplyDemandSignal[];
  /** Short plain-language summary for a non-specialist. */
  summary: string;
  source: SourceAttribution;
}

/** A single supply/demand indicator (e.g. stocks-to-use, export pace). */
export interface SupplyDemandSignal {
  label: string; // e.g. "Stocks-to-use ratio"
  value: string; // formatted value, e.g. "12.4%"
  /** Directional read for quick scanning. */
  trend?: "up" | "down" | "flat";
  /** Whether the trend is supportive (bullish), bearish, or neutral. */
  sentiment?: "bullish" | "bearish" | "neutral";
  note?: string;
}

/** Harvest / yield outlook for a commodity × region. */
export interface CropYieldEstimate {
  commodity: CommodityId;
  region: RegionId;
  marketingYear: string; // e.g. "2025/26"
  cropStage: string; // e.g. "Silking", "Harvesting", "Dormant"
  /** 0–100 progress through the current stage / season, if known. */
  stageProgressPct?: number;
  plantedAreaMnHa?: number;
  harvestedAreaMnHa?: number;
  /** Yield estimate with comparisons. */
  yield: {
    value: number;
    unit: string; // e.g. "mt/ha", "bu/ac"
    vsPriorYearPct: number; // % change vs. prior year
    vsFiveYearAvgPct: number; // % change vs. 5-year average
  };
  /** Production estimate, if provided. */
  productionMnMt?: number;
  /** Crop condition ratings (categories summing roughly to 100). */
  conditionRatings?: { label: string; pct: number }[];
  /** Notable weather / agronomic risks. */
  weatherRisks: WeatherRisk[];
  summary: string;
  confidence: Confidence;
  source: SourceAttribution;
}

export interface WeatherRisk {
  label: string; // e.g. "Dryness in central Argentina"
  severity: "low" | "moderate" | "high";
  note?: string;
}

/** A single forward-looking price scenario. */
export interface PriceScenario {
  label: "low" | "base" | "high";
  value: number;
  /** Subjective probability weight (0–1), optional. */
  probability?: number;
}

/**
 * Forward price projection over a horizon, expressed as a low/base/high range
 * with explicit assumptions. This is decision-support, NOT financial advice.
 */
export interface PriceProjection {
  commodity: CommodityId;
  region: RegionId;
  horizonMonths: HorizonMonths;
  unit: string;
  currency: string;
  /** Price the projection is anchored to. */
  anchorPrice: number;
  /** Target date the projection refers to. */
  targetDate: string;
  scenarios: PriceScenario[]; // low / base / high
  /** Key drivers behind the range. */
  drivers: ProjectionDriver[];
  /** Explicit modelling assumptions. */
  assumptions: string[];
  confidence: Confidence;
  /** Mandatory disclaimer text surfaced in the UI. */
  disclaimer: string;
  source: SourceAttribution;
}

export interface ProjectionDriver {
  label: string;
  /** Whether this driver pushes price up or down on balance. */
  direction: "bullish" | "bearish" | "mixed";
  weight?: "primary" | "secondary";
  note?: string;
}

/** A publication / report / article in the feed. */
export interface Publication {
  id: string;
  title: string;
  source: string; // e.g. "USDA FAS GAIN", "Reuters Agriculture"
  /** ISO timestamp of publication. */
  publishedAt: string;
  summary: string;
  url: string;
  commodities: CommodityId[];
  regions: RegionId[];
  /** Coarse content type for filtering / iconography. */
  kind: "report" | "article" | "data-release" | "forecast";
  isSample: boolean;
}

// ---------------------------------------------------------------------------
// Filter + request shapes shared by UI and the adapter/API layer.
// ---------------------------------------------------------------------------

export interface DashboardFilters {
  commodity: CommodityId;
  region: RegionId;
  horizon: HorizonMonths;
  /** Free-text search across commodities, regions, and publications. */
  query: string;
}

/** Generic envelope so panels can render loading / error / empty uniformly. */
export interface DataResult<T> {
  data: T | null;
  /** True when the value (or any part of it) is sample data. */
  isSample: boolean;
  /** Non-fatal note, e.g. "Live source unavailable — showing sample data." */
  notice?: string;
  /** Fatal error message, if the request failed entirely. */
  error?: string;
  /** ISO timestamp this result was assembled. */
  generatedAt: string;
}
