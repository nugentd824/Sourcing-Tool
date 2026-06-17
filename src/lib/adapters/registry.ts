// =============================================================================
// Provider registry — the single place that knows which concrete providers
// exist and in what priority order. API routes call ONLY these resolver
// functions; they never import a provider directly.
//
// Selection rule: try registered providers in order; use the first whose
// `supports(query)` is true AND whose call succeeds. On any failure, fall
// through to the next provider (the sample provider is always last, so a
// result is guaranteed). Responses are cached with a short TTL.
//
// To wire a real source live: implement its provider, then add it ABOVE the
// sample provider in the relevant list below. No UI or API change needed.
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
} from "./interfaces";
import type {
  PriceSeries,
  CropYieldEstimate,
  PriceProjection,
  Publication,
  DataResult,
} from "../types";
import { withCache } from "./cache";

import {
  samplePriceProvider,
  sampleYieldProvider,
  sampleProjectionProvider,
  samplePublicationProvider,
} from "./sample/sampleProviders";
import { worldBankPinkSheetProvider } from "./real/worldBankPinkSheet";
import { usdaWasdeProjectionProvider, usdaNassYieldProvider } from "./real/usdaWasde";
import { rssPublicationProvider } from "./real/publicationsRss";

// --- ordered provider chains (highest priority first) ----------------------
// The sample provider MUST remain last in every chain.

const PRICE_PROVIDERS: PriceProvider[] = [worldBankPinkSheetProvider, samplePriceProvider];
const YIELD_PROVIDERS: YieldProvider[] = [usdaNassYieldProvider, sampleYieldProvider];
const PROJECTION_PROVIDERS: ProjectionProvider[] = [usdaWasdeProjectionProvider, sampleProjectionProvider];
const PUBLICATION_PROVIDERS: PublicationProvider[] = [rssPublicationProvider, samplePublicationProvider];

function nowIso(): string {
  return new Date().toISOString();
}

/**
 * Walks a provider chain: first supporting provider that resolves wins.
 * Returns the value plus whether a non-sample provider was tried and failed
 * (so the UI can show a "live source unavailable" notice).
 */
async function resolveChain<P extends { info: { isSample: boolean; name: string }; supports: (q: Q) => boolean }, Q, R>(
  providers: P[],
  query: Q,
  call: (p: P, q: Q) => Promise<R>,
): Promise<{ value: R; isSample: boolean; notice?: string }> {
  let degraded = false;
  let lastError: unknown;
  for (const provider of providers) {
    if (!provider.supports(query)) continue;
    try {
      const value = await call(provider, query);
      const notice = degraded ? "Live source unavailable — showing fallback/sample data." : undefined;
      return { value, isSample: provider.info.isSample, notice };
    } catch (err) {
      lastError = err;
      if (!provider.info.isSample) degraded = true; // a real source failed; keep going
    }
  }
  throw lastError ?? new Error("No provider could satisfy the request.");
}

// --- public resolvers (used by API routes) ---------------------------------

export async function resolvePriceSeries(query: PriceQuery): Promise<DataResult<PriceSeries>> {
  const key = `price:${query.commodity}:${query.region}`;
  try {
    const { value, isSample, notice } = await withCache(key, () =>
      resolveChain(PRICE_PROVIDERS, query, (p, q) => p.getPriceSeries(q)),
    );
    return { data: value, isSample, notice, generatedAt: nowIso() };
  } catch (err) {
    return { data: null, isSample: false, error: errorMessage(err), generatedAt: nowIso() };
  }
}

export async function resolveYieldEstimate(query: YieldQuery): Promise<DataResult<CropYieldEstimate>> {
  const key = `yield:${query.commodity}:${query.region}`;
  try {
    const { value, isSample, notice } = await withCache(key, () =>
      resolveChain(YIELD_PROVIDERS, query, (p, q) => p.getYieldEstimate(q)),
    );
    return { data: value, isSample, notice, generatedAt: nowIso() };
  } catch (err) {
    return { data: null, isSample: false, error: errorMessage(err), generatedAt: nowIso() };
  }
}

export async function resolveProjection(query: ProjectionQuery): Promise<DataResult<PriceProjection>> {
  const key = `projection:${query.commodity}:${query.region}:${query.horizonMonths}`;
  try {
    const { value, isSample, notice } = await withCache(key, () =>
      resolveChain(PROJECTION_PROVIDERS, query, (p, q) => p.getProjection(q)),
    );
    return { data: value, isSample, notice, generatedAt: nowIso() };
  } catch (err) {
    return { data: null, isSample: false, error: errorMessage(err), generatedAt: nowIso() };
  }
}

export async function resolvePublications(query: PublicationQuery): Promise<DataResult<Publication[]>> {
  // Publications depend on the free-text query, so include it in the cache key.
  const key = `pubs:${query.commodity}:${query.region}:${query.query ?? ""}:${query.limit ?? ""}`;
  try {
    const { value, isSample, notice } = await withCache(key, () =>
      resolveChain(PUBLICATION_PROVIDERS, query, (p, q) => p.getPublications(q)),
    );
    return { data: value, isSample, notice, generatedAt: nowIso() };
  } catch (err) {
    return { data: null, isSample: false, error: errorMessage(err), generatedAt: nowIso() };
  }
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Unknown error resolving data.";
}

/** Introspection for an "about / data sources" view. */
export function listProviders() {
  return {
    price: PRICE_PROVIDERS.map((p) => p.info),
    yield: YIELD_PROVIDERS.map((p) => p.info),
    projection: PROJECTION_PROVIDERS.map((p) => p.info),
    publications: PUBLICATION_PROVIDERS.map((p) => p.info),
    dataMode: process.env.DATA_MODE ?? "sample",
  };
}
