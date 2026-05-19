const store = new Map<string, number[]>();

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = (store.get(key) ?? []).filter(t => now - t < windowMs);
  if (prev.length >= limit) return false;
  prev.push(now);
  store.set(key, prev);
  return true;
}
