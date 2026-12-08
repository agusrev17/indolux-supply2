import { getClientIp, sendJson } from './http.js';

const buckets = new Map();

/**
 * Sliding-window rate limiter for sensitive serverless endpoints.
 */
export function checkRateLimit(req, res, { key = 'default', limit = 20, windowMs = 60_000 } = {}) {
  const ip = getClientIp(req);
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();

  let timestamps = buckets.get(bucketKey) || [];
  timestamps = timestamps.filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    const retryAfterSec = Math.ceil((windowMs - (now - timestamps[0])) / 1000);
    res.setHeader('Retry-After', String(Math.max(retryAfterSec, 1)));
    res.setHeader('X-RateLimit-Remaining', '0');
    sendJson(res, 429, {
      ok: false,
      error: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat.'
    });
    return false;
  }

  timestamps.push(now);
  buckets.set(bucketKey, timestamps);

  // Prevent unbounded memory growth on warm instances
  if (buckets.size > 2000) {
    const oldestKey = buckets.keys().next().value;
    buckets.delete(oldestKey);
  }

  res.setHeader('X-RateLimit-Remaining', String(Math.max(limit - timestamps.length, 0)));
  return true;
}
