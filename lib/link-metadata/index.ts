import { assertNever } from "@/lib/assert-never";
import { LIMITS } from "./config";
import { parseMetadata, type LinkMetadata } from "./parse";
import { fetchPage } from "./request";
import { parseAllowedUrl, reject } from "./url";

export type { LinkMetadata };

/**
 * Reads a page's title, description and preview image.
 *
 * This fetches URLs chosen by users, so it must never reach internal
 * services (SSRF). The steps, and where each one lives:
 *
 *  1. url.ts              Is it a plain public http(s) link? http(s) only,
 *                         default ports, no credentials, no localhost-style
 *                         names, no private IP literals. Otherwise 422.
 *  2. request.ts          Resolve the hostname, refuse private results, then
 *                         connect to that exact IP (no DNS rebinding), with a
 *                         timeout and a small HTML-only read.
 *  3. this file           Decide what the response means (see the switch).
 *                         Redirects are followed by hand, re-running step 1.
 *  4. parse.ts            Pull title / description / image out of <head>,
 *                         using the field table in config.ts.
 *
 * It resolves to a LinkMetadata, with null for anything it couldn't find, or
 * throws an ApiError (422) when the link is refused. All limits, headers,
 * selectors and messages are in config.ts.
 */
export async function fetchLinkMetadata(rawUrl: string): Promise<LinkMetadata> {
  let url = parseAllowedUrl(rawUrl);

  for (let redirects = 0; redirects <= LIMITS.maxRedirects; redirects++) {
    const page = await fetchPage(url);

    switch (page.kind) {
      case "redirect":
        url = parseAllowedUrl(new URL(page.location, url).toString());
        break;
      case "empty":
        return parseMetadata("", url);
      case "html":
        return parseMetadata(page.status >= 400 ? "" : page.html, url);
      default:
        return assertNever(page);
    }
  }

  throw reject("tooManyRedirects");
}
