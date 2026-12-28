const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ENTRIES = 10_000;

const attempts = new Map<string, { count: number; resetAt: number }>();

export function consumeAttempt(key: string): number {
  const now = Date.now();
  const entry = attempts.get(key);

  if (entry && entry.resetAt > now) {
    if (entry.count >= MAX_FAILURES) {
      return Math.ceil((entry.resetAt - now) / 1000);
    }

    entry.count += 1;
    return 0;
  }

  if (attempts.size >= MAX_ENTRIES) {
    for (const [storedKey, stored] of attempts) {
      if (stored.resetAt <= now) attempts.delete(storedKey);
    }
  }

  attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  return 0;
}

export function resetAttempts(key: string): void {
  attempts.delete(key);
}
