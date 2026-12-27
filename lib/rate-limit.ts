import { ApiError, HTTP_STATUS } from "@/lib/errors";

const WINDOW_MS = 60_000;

export function createRateLimiter(maxPerMinute: number) {
  const hits = new Map<string, number[]>();

  return (userId: string) => {
    const now = Date.now();
    const recent = (hits.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
    hits.set(userId, recent);
    if (recent.length >= maxPerMinute) {
      throw new ApiError(
        HTTP_STATUS.TOO_MANY_REQUESTS,
        "Too many requests. Try again in a minute.",
      );
    }
    recent.push(now);
  };
}
