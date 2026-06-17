// =============================================================================
// Sample providers — concrete implementations of each adapter interface that
// return the clearly-labeled sample data set. These are always registered as
// the lowest-priority fallback so panels never render empty in a fresh build.
// =============================================================================

import type {
  PriceProvider,
  YieldProvider,
  ProjectionProvider,
  PublicationProvider,
  PriceQuery,
  YieldQuery,
  ProjectionQuery,
  PublicationQuery,
  ProviderInfo,
} from "../interfaces";
import {
  samplePriceSeries,
  sampleYieldEstimate,
  sampleProjection,
  filterPublications,
} from "./sampleData";

const info: ProviderInfo = { id: "sample", name: "Sample data set", isSample: true };

export const samplePriceProvider: PriceProvider = {
  info,
  supports: (_q: PriceQuery) => true,
  async getPriceSeries(q) {
    return samplePriceSeries(q.commodity, q.region);
  },
};

export const sampleYieldProvider: YieldProvider = {
  info,
  supports: (_q: YieldQuery) => true,
  async getYieldEstimate(q) {
    return sampleYieldEstimate(q.commodity, q.region);
  },
};

export const sampleProjectionProvider: ProjectionProvider = {
  info,
  supports: (_q: ProjectionQuery) => true,
  async getProjection(q) {
    return sampleProjection(q.commodity, q.region, q.horizonMonths);
  },
};

export const samplePublicationProvider: PublicationProvider = {
  info,
  supports: (_q: PublicationQuery) => true,
  async getPublications(q) {
    return filterPublications(q.commodity, q.region, q.query, q.limit);
  },
};
