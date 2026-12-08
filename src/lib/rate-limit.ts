import { headers } from 'next/headers';

// shortcut: in-memory rate limiter per serverless instance; upgrade to Upstash Redis if strict cross-instance throttling is needed.
const buckets = new Map<string, number[]>();

export async function checkRateLimit(scope: string, maxRequests = 5, windowMs = 60_000): Promise<boolean> {
  const headerStore = await headers();
  const forwarded = headerStore.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() || headerStore.get('x-real-ip') || 'local';
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= maxRequests) {
    buckets.set(key, recent);
    return false;
  }

  recent.push(now);
  buckets.set(key, recent);
  return true;
}
