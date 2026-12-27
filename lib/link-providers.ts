import type { ItemType } from "@/types/content-type";

type LinkRule = {
  type: ItemType;
  domains: readonly string[];
  paths?: readonly string[];
};

export const LINK_RULES: readonly LinkRule[] = [
  { type: "YOUTUBE", domains: ["youtube.com", "youtu.be"] },
  { type: "TWITTER", domains: ["twitter.com", "x.com"] },
  { type: "SPOTIFY", domains: ["spotify.com"] },
  { type: "GITHUB", domains: ["github.com"] },
];

const hostMatches = (host: string, domain: string) =>
  host === domain || host.endsWith(`.${domain}`);

const FALLBACK_TYPE: ItemType = "ARTICLE";

export function detectItemType(url: string): ItemType {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return FALLBACK_TYPE;
  }

  const host = parsed.hostname.toLowerCase();
  const rule = LINK_RULES.find(
    ({ domains, paths }) =>
      domains.some((domain) => hostMatches(host, domain)) &&
      (!paths || paths.some((prefix) => parsed.pathname.startsWith(prefix))),
  );

  return rule?.type ?? FALLBACK_TYPE;
}

export type EnrichStrategy = "ai" | "page" | "none";

const ENRICH_STRATEGY: Record<ItemType, EnrichStrategy> = {
  YOUTUBE: "ai",
  TWITTER: "ai",
  SPOTIFY: "ai",
  ARTICLE: "page",
  GITHUB: "page",
  OTHER: "page",
  NOTE: "none",
};

export const enrichStrategyFor = (type: ItemType): EnrichStrategy =>
  ENRICH_STRATEGY[type];

export const isAnalyzable = (type: ItemType) =>
  enrichStrategyFor(type) === "ai";
