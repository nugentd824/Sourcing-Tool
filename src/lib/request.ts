// =============================================================================
// Shared parsing/validation for API-route query params → typed domain values.
// Keeps validation in one place so every route rejects bad input consistently.
// =============================================================================

import { isCommodityId, isRegionId, isHorizon } from "./domain";
import type { CommodityId, RegionId, HorizonMonths } from "./types";

export interface ParsedQuery {
  commodity: CommodityId;
  region: RegionId;
  horizon: HorizonMonths;
  query: string;
  limit?: number;
}

export class BadRequestError extends Error {}

export function parseQuery(searchParams: URLSearchParams): ParsedQuery {
  const commodity = searchParams.get("commodity") ?? "";
  const region = searchParams.get("region") ?? "";
  const horizonRaw = Number(searchParams.get("horizon") ?? "3");
  const query = (searchParams.get("q") ?? "").slice(0, 200);
  const limitRaw = searchParams.get("limit");

  if (!isCommodityId(commodity)) {
    throw new BadRequestError(`Invalid or missing 'commodity' (got "${commodity}").`);
  }
  if (!isRegionId(region)) {
    throw new BadRequestError(`Invalid or missing 'region' (got "${region}").`);
  }
  if (!isHorizon(horizonRaw)) {
    throw new BadRequestError(`Invalid 'horizon' (got "${horizonRaw}"). Use 1, 3, 6 or 12.`);
  }

  const limit = limitRaw ? Math.max(1, Math.min(50, Number(limitRaw) || 20)) : undefined;

  return { commodity, region, horizon: horizonRaw, query, limit };
}
