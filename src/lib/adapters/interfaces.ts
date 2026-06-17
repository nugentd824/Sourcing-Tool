// =============================================================================
// Adapter interfaces — the swappable seam of the data layer.
//
// Each data type has exactly one provider interface. The UI and API routes
// depend only on these interfaces, never on a concrete source. To add a real
// feed (USDA, World Bank, CME, ...), implement the relevant interface and
// register it in `registry.ts`. No UI change required.
// =============================================================================

import type {
  CommodityId,
  RegionId,
  HorizonMonths,
  PriceSeries,
  CropYieldEstimate,
  PriceProjection,
  Publication,
} from "../types";

export interface ProviderInfo {
  /** Stable id, e.g. "world-bank-pink-sheet". */
  id: string;
  /** Display name, e.g. "World Bank Pink Sheet". */
  name: string;
  /** True when this provider serves illustrative sample data. */
  isSample: boolean;
}

export interface PriceQuery {
  commodity: CommodityId;
  region: RegionId;
}

export interface YieldQuery {
  commodity: CommodityId;
  region: RegionId;
}

export interface ProjectionQuery {
  commodity: CommodityId;
  region: RegionId;
  horizonMonths: HorizonMonths;
}

export interface PublicationQuery {
  commodity: CommodityId;
  region: RegionId;
  query?: string;
  limit?: number;
}

/** Provides price history + current market snapshot. */
export interface PriceProvider {
  readonly info: ProviderInfo;
  /** Returns true if this provider can serve the given query. */
  supports(query: PriceQuery): boolean;
  getPriceSeries(query: PriceQuery): Promise<PriceSeries>;
}

/** Provides harvest / yield outlook. */
export interface YieldProvider {
  readonly info: ProviderInfo;
  supports(query: YieldQuery): boolean;
  getYieldEstimate(query: YieldQuery): Promise<CropYieldEstimate>;
}

/** Provides forward price projections. */
export interface ProjectionProvider {
  readonly info: ProviderInfo;
  supports(query: ProjectionQuery): boolean;
  getProjection(query: ProjectionQuery): Promise<PriceProjection>;
}

/** Provides the publications feed. */
export interface PublicationProvider {
  readonly info: ProviderInfo;
  supports(query: PublicationQuery): boolean;
  getPublications(query: PublicationQuery): Promise<Publication[]>;
}
