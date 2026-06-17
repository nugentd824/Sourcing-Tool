// =============================================================================
// RSS / report-schedule publications provider — STUB.
//
// Production plan (suggested build order step 3): aggregate RSS feeds and
// report-release schedules from the public sources (USDA, FAO AMIS, IGC, World
// Bank, CONAB, EU MARS) plus reputable trade press, then filter by the active
// commodity/region keywords and sort reverse-chronologically.
//
// Implementation notes:
//   - Maintain a registry of { url, source, defaultCommodities, defaultRegions }.
//   - Fetch + parse each feed server-side (avoids CORS, centralizes caching).
//   - Tag each item with commodities/regions via keyword matching on title +
//     summary, then merge, de-dupe, filter, and sort.
//   - Respect each source's robots/terms; cache aggressively (feeds are slow).
//
// Stubbed: reports unsupported so the registry uses the sample feed. Set
// PUBLICATIONS_RSS_ENABLED-style config + implement `getPublications` to go live.
// =============================================================================

import type { PublicationProvider, PublicationQuery, ProviderInfo } from "../interfaces";
import type { Publication } from "../../types";

const ENABLED = process.env.DATA_MODE === "live" && Boolean(process.env.PUBLICATIONS_RSS_FEEDS);

const info: ProviderInfo = { id: "rss-aggregate", name: "RSS aggregate feed", isSample: false };

/** Curated default feed list to implement against (illustrative). */
export const DEFAULT_FEEDS: { url: string; source: string }[] = [
  { url: "https://www.fas.usda.gov/rss", source: "USDA FAS" },
  { url: "https://www.reuters.com/arc/outboundfeeds/rss/category/markets/commodities/", source: "Reuters Agriculture" },
  { url: "https://www.amis-outlook.org/", source: "FAO AMIS" },
  { url: "https://www.igc.int/en/rss.aspx", source: "International Grains Council" },
];

export const rssPublicationProvider: PublicationProvider = {
  info,
  supports(_q: PublicationQuery) {
    return ENABLED;
  },
  async getPublications(_q: PublicationQuery): Promise<Publication[]> {
    // TODO: fetch + parse DEFAULT_FEEDS, keyword-tag, filter, sort, de-dupe.
    throw new Error("rssPublicationProvider.getPublications not implemented.");
  },
};
