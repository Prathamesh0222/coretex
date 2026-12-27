import {
  FileText,
  Github,
  Link2,
  Music,
  Newspaper,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import type { Item, ItemType } from "@/types/content-type";

export const ITEM_META: Record<ItemType, { label: string; icon: LucideIcon }> =
  {
    YOUTUBE: { label: "YouTube", icon: Youtube },
    TWITTER: { label: "Twitter", icon: Twitter },
    SPOTIFY: { label: "Spotify", icon: Music },
    NOTE: { label: "Note", icon: FileText },
    ARTICLE: { label: "Article", icon: Newspaper },
    GITHUB: { label: "GitHub", icon: Github },
    OTHER: { label: "Link", icon: Link2 },
  };

export type CategoryKey =
  | "all"
  | "youtube"
  | "twitter"
  | "spotify"
  | "notes"
  | "links";

export const CATEGORIES: {
  key: CategoryKey;
  label: string;
  match: (type: ItemType) => boolean;
}[] = [
  { key: "all", label: "All", match: () => true },
  { key: "youtube", label: "YouTube", match: (t) => t === "YOUTUBE" },
  { key: "twitter", label: "Twitter", match: (t) => t === "TWITTER" },
  { key: "spotify", label: "Spotify", match: (t) => t === "SPOTIFY" },
  { key: "notes", label: "Notes", match: (t) => t === "NOTE" },
  {
    key: "links",
    label: "Links",
    match: (t) => t === "ARTICLE" || t === "GITHUB" || t === "OTHER",
  },
];

export const typesInCategory = (key: CategoryKey): ItemType[] | undefined => {
  const category = CATEGORIES.find((c) => c.key === key);
  if (!category || key === "all") return undefined;
  return (Object.keys(ITEM_META) as ItemType[]).filter(category.match);
};

export const isCategoryKey = (value: string | null): value is CategoryKey =>
  CATEGORIES.some((category) => category.key === value);

export function getYoutubeId(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1) || null;
    }
    const v = parsed.searchParams.get("v");
    if (v) return v;
    const match = parsed.pathname.match(/\/(?:embed|shorts|live)\/([\w-]+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function getTweetHandle(url: string | null): string | null {
  if (!url) return null;
  try {
    const [handle] = new URL(url).pathname.split("/").filter(Boolean);
    return handle && handle !== "i" ? handle : null;
  } catch {
    return null;
  }
}

export function getSpotifyEmbedUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const [kind, id] = new URL(url).pathname.split("/").filter(Boolean);
    return kind && id ? `https://open.spotify.com/embed/${kind}/${id}` : null;
  } catch {
    return null;
  }
}

export function getHostname(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export function normalizeUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(candidate);
    return parsed.hostname.includes(".") ? parsed.toString() : null;
  } catch {
    return null;
  }
}

const PRIVATE_HOST =
  /^(localhost|.*\.(localhost|local|internal|lan)|127\..*|10\..*|192\.168\..*|169\.254\..*|172\.(1[6-9]|2\d|3[01])\..*|\[.*\])$/i;

export function getLinkProblem(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  const normalized = normalizeUrl(value);
  if (normalized) {
    return PRIVATE_HOST.test(new URL(normalized).hostname)
      ? "Local and private addresses can't be saved. Use a public link."
      : null;
  }

  const host =
    value.replace(/^https?:\/\//i, "").match(/^(\[[^\]]*\]|[^/?#:]+)/)?.[0] ??
    "";
  return PRIVATE_HOST.test(host)
    ? "Local and private addresses can't be saved. Use a public link."
    : "That doesn't look like a valid link. Try https://example.com";
}

export { detectItemType, isAnalyzable } from "@/lib/link-providers";

export function matchesSearch(item: Item, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    item.title.toLowerCase().includes(q) ||
    (item.summary?.toLowerCase().includes(q) ?? false) ||
    (item.text?.toLowerCase().includes(q) ?? false) ||
    item.tags.some((t) => t.tag.name.toLowerCase().includes(q))
  );
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}
