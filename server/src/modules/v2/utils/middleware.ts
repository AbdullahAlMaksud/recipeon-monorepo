import type { Context, Next } from 'hono';
import { jsonError } from './response';

export async function adminAuthMiddleware(c: Context, next: Next) {
  const adminKey = process.env.ADMIN_API_KEY?.trim();

  // If no admin key is configured, do not expose unprotected admin endpoints
  if (!adminKey) {
    return jsonError(
      c,
      'admin_auth_not_configured',
      'Admin authorization is not configured on this server. This administrative endpoint is disabled.',
      503,
    );
  }

  const authHeader = c.req.header('authorization') || c.req.header('Authorization');
  let providedKey = '';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    providedKey = authHeader.slice(7).trim();
  } else {
    providedKey = (c.req.header('x-admin-key') || c.req.header('X-Admin-Key') || '').trim();
  }

  if (!providedKey || providedKey !== adminKey) {
    return jsonError(
      c,
      'unauthorized',
      'Valid administrator credentials are required to perform this action.',
      401,
    );
  }

  await next();
}

/**
 * In-memory sliding-window rate limiter for V2 endpoints (e.g. ratings submission)
 */
export function v2RateLimit(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return async (c: Context, next: Next) => {
    const ip =
      c.req.header('cf-connecting-ip') ||
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
      'anonymous';
    const clientKey = `${ip}:${c.req.path}`;
    const now = Date.now();
    const timestamps = (hits.get(clientKey) || []).filter((t) => now - t < windowMs);

    if (timestamps.length >= maxRequests) {
      return jsonError(
        c,
        'rate_limited',
        'Too many requests. Please wait a moment before trying again.',
        429,
      );
    }

    timestamps.push(now);
    hits.set(clientKey, timestamps);
    await next();
  };
}
