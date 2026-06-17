// =============================================================================
// USDA providers — STUBS for WASDE (supply/demand + price ranges) and NASS
// Quick Stats (US production & crop condition).
//
// - WASDE: monthly World Agricultural Supply & Demand Estimates. Published as
//   structured files / Oracle dataset; provides global balance sheets and
//   season-average price ranges → ideal for the Projection + Market signals.
// - NASS Quick Stats: free JSON API (requires USDA_NASS_API_KEY) for US
//   production, yield and weekly crop-condition / progress → ideal for the
//   Harvest & Yield panel for North America.
//
// Both are stubbed: they declare support but throw until implemented, so the
// registry falls through to sample data. Verify endpoints + terms:
//   WASDE: https://www.usda.gov/oce/commodity/wasde
//   NASS:  https://quickstats.nass.usda.gov/api
// =============================================================================

import type {
  ProjectionProvider,
  YieldProvider,
  ProjectionQuery,
  YieldQuery,
  ProviderInfo,
} from "../interfaces";
import type { PriceProjection, CropYieldEstimate } from "../../types";

const NASS_KEY = process.env.USDA_NASS_API_KEY ?? "";
const NASS_ENABLED = Boolean(NASS_KEY);
const WASDE_ENABLED = Boolean(process.env.USDA_FAS_BASE_URL) || false;

const wasdeInfo: ProviderInfo = { id: "usda-wasde", name: "USDA WASDE", isSample: false };
const nassInfo: ProviderInfo = { id: "usda-nass", name: "USDA NASS Quick Stats", isSample: false };

// WASDE balance-sheet projections are most meaningful for major grains/oilseeds.
const WASDE_COMMODITIES = new Set(["corn", "wheat", "soybeans", "soybean-oil", "rice", "sugar"]);

export const usdaWasdeProjectionProvider: ProjectionProvider = {
  info: wasdeInfo,
  supports(q: ProjectionQuery) {
    return WASDE_ENABLED && WASDE_COMMODITIES.has(q.commodity);
  },
  async getProjection(_q: ProjectionQuery): Promise<PriceProjection> {
    // TODO: read WASDE season-average price range + balance sheet → scenarios.
    throw new Error("usdaWasdeProjectionProvider.getProjection not implemented.");
  },
};

export const usdaNassYieldProvider: YieldProvider = {
  info: nassInfo,
  supports(q: YieldQuery) {
    // NASS covers US (North America) production & crop condition.
    return NASS_ENABLED && q.region === "north-america";
  },
  async getYieldEstimate(_q: YieldQuery): Promise<CropYieldEstimate> {
    // TODO: query https://quickstats.nass.usda.gov/api/api_GET with NASS_KEY.
    throw new Error("usdaNassYieldProvider.getYieldEstimate not implemented.");
  },
};
