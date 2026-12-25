/**
 * Small per-visitor limit held in this process's memory.
 * On serverless hosting every instance has its own memory and loses it when it stops, so the real
 * limit is looser than the numbers below. It slows down a careless script, not a determined attacker.
 * For a hard limit use the host's firewall or a shared store such as Redis.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_KEYS = 5000;
const hits = new Map<string, number[]>();

export function allowRequest(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return false;
  if (hits.size >= MAX_KEYS) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    if (hits.size >= MAX_KEYS) hits.clear();
  }
  hits.set(key, [...recent, now]);
  return true;
}

export const resetRateLimit = () => hits.clear();
