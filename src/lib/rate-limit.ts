// Fixed-window rate limit kept in process memory. Enough for one server instance;
// behind several instances move the counter to Redis (TZ 9 lists Redis as the cache).
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimited(key: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    if (hits.size > 10_000) for (const [k, e] of hits) if (e.reset < now) hits.delete(k);
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}
