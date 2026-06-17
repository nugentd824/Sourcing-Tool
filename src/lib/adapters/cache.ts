// =============================================================================
// Tiny in-memory TTL cache used by the registry to avoid hammering sources
// and to degrade gracefully (serve a recent value if a live source blips).
//
// This is process-local and intentionally simple. In production behind a
// serverless platform, swap for a shared cache (Redis, Vercel KV) without
// touching call sites — the get/set signature stays the same.
// =============================================================================

interface Entry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, Entry<unknown>>();

const DEFAULT_TTL_MS = 1000 * 60 * 10; // 10 minutes

export function cacheGet<T>(key: string): T | undefined {
  const entry = store.get(key) as Entry<T> | undefined;
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return entry.value;
}

export function cacheSet<T>(key: string, value: T, ttlMs: number = DEFAULT_TTL_MS): void {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

/**
 * Wraps an async producer with read-through caching. On producer failure,
 * falls back to a stale cached value when one exists (graceful degradation).
 */
export async function withCache<T>(
  key: string,
  producer: () => Promise<T>,
  ttlMs: number = DEFAULT_TTL_MS,
): Promise<T> {
  const hit = cacheGet<T>(key);
  if (hit !== undefined) return hit;

  try {
    const value = await producer();
    cacheSet(key, value, ttlMs);
    return value;
  } catch (err) {
    // Last-ditch: a previously-stored (now-expired) value beats nothing.
    const stale = store.get(key) as Entry<T> | undefined;
    if (stale) return stale.value;
    throw err;
  }
}

/** Test/util: clear everything. */
export function cacheClear(): void {
  store.clear();
}
