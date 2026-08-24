/**
 * Rate limiting semplice in memoria per l'endpoint di analisi.
 * Adatto a un MVP a singola istanza; in un ambiente distribuito andrebbe
 * sostituito con uno store condiviso (es. Redis).
 */

const WINDOW_MS = 60_000; // 1 minuto
const MAX_REQUESTS_PER_WINDOW = 5;

interface Bucket {
  count: number;
  windowStart: number;
}

const buckets = new Map<string, Bucket>();

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart > WINDOW_MS) {
    buckets.set(key, { count: 1, windowStart: now });
    return false;
  }

  bucket.count += 1;
  if (bucket.count > MAX_REQUESTS_PER_WINDOW) {
    return true;
  }
  return false;
}
