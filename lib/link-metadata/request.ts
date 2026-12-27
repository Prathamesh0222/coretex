import dns from "node:dns/promises";
import http, { type IncomingMessage } from "node:http";
import https from "node:https";
import net from "node:net";
import { isBlockedIp } from "./blocked-addresses";
import { HTML_CONTENT_TYPE, LIMITS, REQUEST_HEADERS } from "./config";

export type PageResponse =
  | { kind: "redirect"; status: number; location: string }
  | { kind: "empty"; status: number }
  | { kind: "html"; status: number; html: string };

/**
 * Resolves a hostname and returns an address that is safe to connect to.
 * Throws if it resolves to anything private, even when only one of several
 * records is.
 */
async function resolvePublicAddress(host: string): Promise<string> {
  const addresses = await dns.lookup(host, { all: true });

  if (!addresses.length || addresses.some((a) => isBlockedIp(a.address))) {
    throw new Error("Blocked address");
  }
  return addresses[0].address;
}

type ResponseKind = PageResponse["kind"];

function classify(res: IncomingMessage): ResponseKind {
  const status = res.statusCode ?? 0;

  if (status >= 300 && status < 400) {
    return typeof res.headers.location === "string" ? "redirect" : "empty";
  }
  return HTML_CONTENT_TYPE.test(String(res.headers["content-type"] ?? ""))
    ? "html"
    : "empty";
}

/** Reads the response body until </head> or the size cap, whichever is first. */
function readHead(res: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let html = "";
    res.setEncoding("utf8");
    res.on("data", (chunk: string) => {
      html += chunk;
      if (html.length > LIMITS.maxBytes || /<\/head>/i.test(html)) {
        resolve(html);
        res.destroy();
      }
    });
    res.on("end", () => resolve(html));
    res.on("error", () => resolve(html));
    res.on("close", () => resolve(html));
  });
}

/**
 * One GET request. Redirects are returned to the caller, never followed.
 *
 * We resolve and check the address ourselves, then connect to that exact IP.
 * The hostname only goes into the Host header and TLS server name, so DNS
 * can't hand back a different (internal) address between the check and the
 * connection. This avoids net's `lookup` hook, which Bun ignores.
 */
export async function fetchPage(url: URL): Promise<PageResponse> {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const address = await resolvePublicAddress(host);
  const client = url.protocol === "https:" ? https : http;

  return new Promise((resolve, reject) => {
    const req = client.request(
      {
        host: address,
        servername: net.isIP(host) ? undefined : host,
        path: `${url.pathname}${url.search}`,
        method: "GET",
        timeout: LIMITS.timeoutMs,
        headers: { ...REQUEST_HEADERS, host: url.host },
      },
      async (res) => {
        const status = res.statusCode ?? 0;

        switch (classify(res)) {
          case "redirect":
            res.resume();
            return resolve({
              kind: "redirect",
              status,
              location: String(res.headers.location),
            });
          case "empty":
            res.resume();
            return resolve({ kind: "empty", status });
          case "html":
            return resolve({ kind: "html", status, html: await readHead(res) });
        }
      },
    );

    req.on("timeout", () => req.destroy(new Error("Timed out")));
    req.on("error", reject);
    req.end();
  });
}
