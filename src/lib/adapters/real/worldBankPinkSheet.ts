// =============================================================================
// World Bank "Pink Sheet" price provider — STUB.
//
// The Pink Sheet is a free monthly commodity price workbook published by the
// World Bank. There is no JSON API; the canonical source is an Excel/CSV file
// updated monthly. A production implementation would:
//   1. Download the latest monthly file from WORLD_BANK_PINK_SHEET_URL.
//   2. Parse the relevant commodity column (e.g. "Maize", "Wheat, US HRW").
//   3. Map World Bank commodity names → our CommodityId and units.
//   4. Return a PriceSeries with source attribution + the file's "as of" month.
//
// This stub declares the interface and currently reports unsupported so the
// registry falls through to the sample provider. Flip `ENABLED` and implement
// `getPriceSeries` to go live. Verify current availability and terms of use:
//   https://www.worldbank.org/en/research/commodity-markets
// =============================================================================

import type { PriceProvider, PriceQuery, ProviderInfo } from "../interfaces";
import type { PriceSeries } from "../../types";

const ENABLED = Boolean(process.env.WORLD_BANK_PINK_SHEET_URL);

// World Bank Pink Sheet covers a subset of our commodities by these names.
const SUPPORTED = new Set(["corn", "wheat", "soybeans", "palm-oil", "coffee", "cocoa", "sugar", "rice"]);

const info: ProviderInfo = {
  id: "world-bank-pink-sheet",
  name: "World Bank Pink Sheet",
  isSample: false,
};

export const worldBankPinkSheetProvider: PriceProvider = {
  info,
  supports(q: PriceQuery) {
    // Pink Sheet is global monthly pricing; region is informational only.
    return ENABLED && SUPPORTED.has(q.commodity);
  },
  async getPriceSeries(_q: PriceQuery): Promise<PriceSeries> {
    // TODO: fetch + parse the monthly workbook from WORLD_BANK_PINK_SHEET_URL.
    throw new Error(
      "worldBankPinkSheetProvider.getPriceSeries not implemented — set WORLD_BANK_PINK_SHEET_URL and implement the parser.",
    );
  },
};
