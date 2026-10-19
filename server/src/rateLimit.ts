import type { MiddlewareHandler } from 'hono';

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/**
 * Fixed-window, per-IP rate limit (in-memory).
 * Protects the AI bill. For multi-instance deployments use a shared store.
 */
export function rateLimit(limit: number, windowMs: number): MiddlewareHandler {
  return async (c, next) => {
    const ip = c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const now = Date.now();

    if (buckets.size > 5000) {
      for (const [key, b] of buckets) if (b.resetAt < now) buckets.delete(key);
    }

    const bucket = buckets.get(ip);
    if (!bucket || bucket.resetAt < now) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
    } else {
      bucket.count += 1;
      if (bucket.count > limit) {
        c.header('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
        return c.json({ error: 'too_many_requests' }, 429);
      }
    }
    await next();
  };
}
