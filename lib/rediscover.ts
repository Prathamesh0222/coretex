import { getHostname, getYoutubeId } from "@/lib/item-meta";
import type { Item } from "@/types/content-type";

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_AGE_DAYS = 14;
const MIN_LIBRARY_SIZE = 6;

function isWorthShowing(item: Item): boolean {
  const title = item.title.trim().toLowerCase();
  if (!title || title === getHostname(item.url)?.toLowerCase()) return false;
  return !!(
    item.summary ||
    item.text?.trim() ||
    item.metadata?.image ||
    getYoutubeId(item.url)
  );
}

export function pickRediscovery(items: Item[], now: number): Item | null {
  if (items.length < MIN_LIBRARY_SIZE) return null;

  const candidates = items
    .filter(
      (item) =>
        now - Date.parse(item.createdAt) >= MIN_AGE_DAYS * DAY_MS &&
        isWorthShowing(item),
    )
    .sort((a, b) => a.id.localeCompare(b.id));

  if (candidates.length === 0) return null;
  return candidates[Math.floor(now / DAY_MS) % candidates.length];
}

export function savedAgo(createdAt: string, now: number): string {
  const days = Math.floor((now - Date.parse(createdAt)) / DAY_MS);
  const [count, unit] =
    days < 60
      ? [Math.floor(days / 7), "week"]
      : days < 365
        ? [Math.floor(days / 30), "month"]
        : [Math.floor(days / 365), "year"];
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}
