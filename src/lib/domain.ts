// =============================================================================
// Domain metadata: the canonical lists of commodities, regions, and horizons
// used to populate filters and label data. Kept UI-agnostic.
// =============================================================================

import type { CommodityId, RegionId, HorizonMonths } from "./types";

export interface CommodityMeta {
  id: CommodityId;
  label: string;
  /** Default trading unit for display. */
  unit: string;
  currency: string;
  /** Primary exchange ticker family, for attribution. */
  exchange?: string;
}

export const COMMODITIES: CommodityMeta[] = [
  { id: "corn", label: "Corn", unit: "USD/bu", currency: "USD", exchange: "CME ZC" },
  { id: "wheat", label: "Wheat", unit: "USD/bu", currency: "USD", exchange: "CME ZW" },
  { id: "soybeans", label: "Soybeans", unit: "USD/bu", currency: "USD", exchange: "CME ZS" },
  { id: "soybean-oil", label: "Soybean Oil", unit: "USc/lb", currency: "USD", exchange: "CME ZL" },
  { id: "palm-oil", label: "Palm Oil", unit: "USD/mt", currency: "USD", exchange: "BMD FCPO" },
  { id: "coffee", label: "Coffee", unit: "USc/lb", currency: "USD", exchange: "ICE KC" },
  { id: "cocoa", label: "Cocoa", unit: "USD/mt", currency: "USD", exchange: "ICE CC" },
  { id: "sugar", label: "Sugar", unit: "USc/lb", currency: "USD", exchange: "ICE SB" },
  { id: "rice", label: "Rice", unit: "USD/cwt", currency: "USD", exchange: "CME ZR" },
];

export interface RegionMeta {
  id: RegionId;
  label: string;
  /** Parent region for drill-down hierarchies (e.g. brazil → south-america). */
  parent?: RegionId;
}

export const REGIONS: RegionMeta[] = [
  { id: "global", label: "Global" },
  { id: "north-america", label: "North America" },
  { id: "south-america", label: "South America" },
  { id: "brazil", label: "Brazil", parent: "south-america" },
  { id: "argentina", label: "Argentina", parent: "south-america" },
  { id: "black-sea", label: "Black Sea" },
  { id: "eu", label: "European Union" },
  { id: "southeast-asia", label: "Southeast Asia" },
  { id: "west-africa", label: "West Africa" },
];

export const HORIZONS: HorizonMonths[] = [1, 3, 6, 12];

export const DEFAULT_FILTERS = {
  commodity: "corn" as CommodityId,
  region: "south-america" as RegionId,
  horizon: 3 as HorizonMonths,
  query: "",
};

// --- lookup helpers ---------------------------------------------------------

const commodityById = new Map(COMMODITIES.map((c) => [c.id, c]));
const regionById = new Map(REGIONS.map((r) => [r.id, r]));

export function commodityLabel(id: CommodityId): string {
  return commodityById.get(id)?.label ?? id;
}

export function commodityMeta(id: CommodityId): CommodityMeta | undefined {
  return commodityById.get(id);
}

export function regionLabel(id: RegionId): string {
  return regionById.get(id)?.label ?? id;
}

export function regionMeta(id: RegionId): RegionMeta | undefined {
  return regionById.get(id);
}

/** Returns the region itself plus its parent chain (for matching publications). */
export function regionLineage(id: RegionId): RegionId[] {
  const chain: RegionId[] = [id];
  let cur = regionById.get(id);
  while (cur?.parent) {
    chain.push(cur.parent);
    cur = regionById.get(cur.parent);
  }
  return chain;
}

export function isCommodityId(value: string): value is CommodityId {
  return commodityById.has(value as CommodityId);
}

export function isRegionId(value: string): value is RegionId {
  return regionById.has(value as RegionId);
}

export function isHorizon(value: number): value is HorizonMonths {
  return HORIZONS.includes(value as HorizonMonths);
}
