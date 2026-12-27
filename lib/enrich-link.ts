import axios from "axios";
import { fetchLinkPreview } from "@/hooks/useContent";
import { assertNever } from "@/lib/assert-never";
import { enrichStrategyFor, type EnrichStrategy } from "@/lib/link-providers";
import type { ItemType } from "@/types/content-type";

export type Enrichment = {
  title: string | null;
  summary: string | null;
  tags: string[];
  image: string | null;
  siteName: string | null;
  needsTitle: boolean;
};

export type EnrichResult = {
  data: Enrichment;
  error: string | null;
};

export const EMPTY_ENRICHMENT: Enrichment = {
  title: null,
  summary: null,
  tags: [],
  image: null,
  siteName: null,
  needsTitle: false,
};

const FAILURE_FALLBACK: Record<EnrichStrategy, string> = {
  ai: "AI analysis is unavailable right now",
  page: "Couldn't read that page",
  none: "",
};

function failureMessage(error: unknown, strategy: EnrichStrategy): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const message = error.response?.data?.error;
    if (status >= 400 && status < 500 && typeof message === "string") {
      return message;
    }
  }
  return FAILURE_FALLBACK[strategy];
}

type AnalyzeResponse = {
  suggestedTitle: string;
  suggestedTags: string[];
  summary: string;
};

async function fromAi(url: string, type: ItemType): Promise<Enrichment> {
  const { data } = await axios.post<AnalyzeResponse>("/api/analyze", {
    url,
    type,
  });
  return {
    ...EMPTY_ENRICHMENT,
    title: data.suggestedTitle || null,
    summary: data.summary || null,
    tags: data.suggestedTags,
  };
}

async function fromPage(url: string): Promise<Enrichment> {
  const page = await fetchLinkPreview(url);
  return {
    ...EMPTY_ENRICHMENT,
    title: page.title,
    summary: page.description,
    image: page.image,
    siteName: page.siteName,
  };
}

export async function enrichLink(
  url: string,
  type: ItemType,
): Promise<EnrichResult> {
  const strategy = enrichStrategyFor(type);

  try {
    switch (strategy) {
      case "ai":
        return { data: await fromAi(url, type), error: null };
      case "page":
        return { data: await fromPage(url), error: null };
      case "none":
        return { data: EMPTY_ENRICHMENT, error: null };
      default:
        return assertNever(strategy);
    }
  } catch (error) {
    return { data: EMPTY_ENRICHMENT, error: failureMessage(error, strategy) };
  }
}
