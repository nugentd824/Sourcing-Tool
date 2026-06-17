"use client";

// =============================================================================
// Persistent dashboard filters. State is the single source of truth that every
// panel reacts to. It is synced to the URL query string (shareable links) and
// mirrored to localStorage (so a return visit restores the last view).
// =============================================================================

import { useCallback, useEffect, useState } from "react";
import type { DashboardFilters } from "@/lib/types";
import { DEFAULT_FILTERS, isCommodityId, isRegionId, isHorizon } from "@/lib/domain";

const STORAGE_KEY = "cid:filters:v1";

function fromSearch(search: string): Partial<DashboardFilters> {
  const params = new URLSearchParams(search);
  const out: Partial<DashboardFilters> = {};
  const c = params.get("commodity");
  const r = params.get("region");
  const h = Number(params.get("horizon"));
  const q = params.get("q");
  if (c && isCommodityId(c)) out.commodity = c;
  if (r && isRegionId(r)) out.region = r;
  if (!Number.isNaN(h) && isHorizon(h)) out.horizon = h;
  if (q != null) out.query = q;
  return out;
}

function readInitial(): DashboardFilters {
  if (typeof window === "undefined") return { ...DEFAULT_FILTERS };
  let base: DashboardFilters = { ...DEFAULT_FILTERS };
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) base = { ...base, ...(JSON.parse(stored) as Partial<DashboardFilters>) };
  } catch {
    /* ignore malformed storage */
  }
  // URL wins over storage so shared links land on the intended view.
  return { ...base, ...fromSearch(window.location.search) };
}

function syncUrl(filters: DashboardFilters): void {
  const params = new URLSearchParams();
  params.set("commodity", filters.commodity);
  params.set("region", filters.region);
  params.set("horizon", String(filters.horizon));
  if (filters.query) params.set("q", filters.query);
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, "", next);
}

export function useFilters() {
  const [filters, setFilters] = useState<DashboardFilters>(() => ({ ...DEFAULT_FILTERS }));
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from URL/localStorage after mount (avoids SSR/CSR mismatch).
  useEffect(() => {
    setFilters(readInitial());
    setHydrated(true);
  }, []);

  // Persist whenever filters change (post-hydration only).
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
    } catch {
      /* ignore quota / privacy-mode errors */
    }
    syncUrl(filters);
  }, [filters, hydrated]);

  const update = useCallback((patch: Partial<DashboardFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setFilters({ ...DEFAULT_FILTERS }), []);

  return { filters, update, reset, hydrated };
}
