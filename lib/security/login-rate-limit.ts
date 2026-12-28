/** In-process login attempt limits (local JSON dev; resets on server restart). */

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

type Bucket = { failures: number; windowStart: number };

const buckets = new Map<string, Bucket>();

function bucketKey(email: string): string {
  return email.trim().toLowerCase();
}

export function resetLoginRateLimitsForTests(): void {
  buckets.clear();
}

export function checkLoginAllowed(email: string): string | null {
  const key = bucketKey(email);
  const now = Date.now();
  const b = buckets.get(key);
  if (!b) return null;
  if (now - b.windowStart > WINDOW_MS) {
    buckets.delete(key);
    return null;
  }
  if (b.failures >= MAX_ATTEMPTS) {
    return "Too many failed sign-in attempts. Try again in about 15 minutes.";
  }
  return null;
}

export function recordLoginFailure(email: string): void {
  const key = bucketKey(email);
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now - b.windowStart > WINDOW_MS) {
    buckets.set(key, { failures: 1, windowStart: now });
    return;
  }
  b.failures += 1;
}

export function recordLoginSuccess(email: string): void {
  buckets.delete(bucketKey(email));
}