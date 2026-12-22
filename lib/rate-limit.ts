/**
 * Small in-memory limiter. It resets on deploy and is per server instance, so
 * it slows abuse down rather than ruling it out.
 */
const hits = new Map<string, number[]>();

export function tooMany(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (now - times[times.length - 1] > 60 * 60 * 1000) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > limit;
}

export const clearLimit = (key: string) => hits.delete(key);

export const clientIp = (headers: Headers) =>
  headers.get("x-forwarded-for")?.split(",")[0].trim() || headers.get("x-real-ip") || "unknown";
