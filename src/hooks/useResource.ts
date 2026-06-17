"use client";

// =============================================================================
// Generic fetch hook for a single API resource. Re-fetches when its query key
// changes, aborts stale in-flight requests, and exposes loading/error/data so
// each panel can render its own loading + empty + error states.
// =============================================================================

import { useEffect, useRef, useState } from "react";
import type { DataResult } from "@/lib/types";

export interface ResourceState<T> {
  data: T | null;
  loading: boolean;
  /** Fatal fetch/parse error (network or non-2xx). */
  error: string | null;
  /** Non-fatal notice from the data layer (e.g. degraded to sample). */
  notice?: string;
  isSample: boolean;
  generatedAt?: string;
}

export function useResource<T>(url: string | null): ResourceState<T> {
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    loading: Boolean(url),
    error: null,
    isSample: false,
  });
  const reqId = useRef(0);

  useEffect(() => {
    if (!url) return;
    const id = ++reqId.current;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        const body = (await res.json()) as DataResult<T> & { error?: string };
        if (id !== reqId.current) return; // a newer request superseded this one
        if (!res.ok) {
          setState({ data: null, loading: false, error: body.error ?? `Request failed (${res.status}).`, isSample: false });
          return;
        }
        setState({
          data: body.data,
          loading: false,
          error: body.error ?? null,
          notice: body.notice,
          isSample: body.isSample,
          generatedAt: body.generatedAt,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || id !== reqId.current) return;
        setState({ data: null, loading: false, error: err instanceof Error ? err.message : "Network error.", isSample: false });
      });

    return () => controller.abort();
  }, [url]);

  return state;
}
