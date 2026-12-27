import { useCallback, useRef, useState } from "react";
import {
  EMPTY_ENRICHMENT,
  enrichLink,
  type EnrichResult,
  type Enrichment,
} from "@/lib/enrich-link";
import { detectItemType } from "@/lib/item-meta";

type LinkDetails = {
  status: "idle" | "reading" | "ready" | "failed";
  data: Enrichment;
  error: string | null;
};

const IDLE: LinkDetails = {
  status: "idle",
  data: EMPTY_ENRICHMENT,
  error: null,
};

type Lookup = { url: string; promise: Promise<EnrichResult | null> };

export function useLinkDetails() {
  const latest = useRef<Lookup | null>(null);
  const [details, setDetails] = useState<LinkDetails>(IDLE);

  const read = useCallback((url: string, retry = false) => {
    if (!retry && latest.current?.url === url) return latest.current.promise;

    const lookup: Lookup = {
      url,
      promise: enrichLink(url, detectItemType(url)).then((result) => {
        if (latest.current !== lookup) return null;
        setDetails({ status: result.error ? "failed" : "ready", ...result });
        return result;
      }),
    };
    latest.current = lookup;
    setDetails({ ...IDLE, status: "reading" });
    return lookup.promise;
  }, []);

  const reset = useCallback(() => {
    latest.current = null;
    setDetails(IDLE);
  }, []);

  return { ...details, read, reset };
}
