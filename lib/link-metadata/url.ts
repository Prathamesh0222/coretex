import net from "node:net";
import { ApiError } from "@/lib/errors";
import { isBlockedIp } from "./blocked-addresses";
import {
  ALLOWED_PROTOCOLS,
  LOCAL_HOST_SUFFIXES,
  REJECTIONS,
  type Rejection,
} from "./config";

export const reject = (reason: Rejection) =>
  new ApiError(422, REJECTIONS[reason]);

const isLocalName = (host: string) =>
  host === "localhost" ||
  LOCAL_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));

export function parseAllowedUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw reject("invalidUrl");
  }

  const defaultPort = ALLOWED_PROTOCOLS[url.protocol];
  if (!defaultPort) throw reject("protocol");
  if (url.username || url.password) throw reject("credentials");
  if (url.port && url.port !== defaultPort) throw reject("port");

  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (isLocalName(host) || (net.isIP(host) && isBlockedIp(host))) {
    throw reject("address");
  }

  return url;
}
