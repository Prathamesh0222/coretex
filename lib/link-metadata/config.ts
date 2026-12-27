export const LIMITS = {
  maxBytes: 512 * 1024,
  timeoutMs: 6_000,
  maxRedirects: 3,
} as const;

export const REQUEST_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (compatible; CoretexLinkPreview/1.0; +https://coretex.app)",
  accept: "text/html,application/xhtml+xml",
  "accept-language": "en",
} as const;

export const ALLOWED_PROTOCOLS: Readonly<Record<string, string>> = {
  "http:": "80",
  "https:": "443",
};

export const LOCAL_HOST_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".lan",
];

export const HTML_CONTENT_TYPE = /text\/html|application\/xhtml\+xml/i;

export const REJECTIONS = {
  invalidUrl: "Invalid URL",
  protocol: "Only http and https links are supported",
  credentials: "Links with credentials are not supported",
  port: "Custom ports are not supported",
  address: "That address isn't allowed",
  tooManyRedirects: "Too many redirects",
} as const;

export type Rejection = keyof typeof REJECTIONS;

export const META_FIELDS = {
  title: { sources: ["og:title", "twitter:title"], max: 200 },
  description: {
    sources: ["og:description", "twitter:description", "description"],
    max: 255,
  },
  image: { sources: ["og:image", "og:image:url", "twitter:image"], max: 2048 },
  siteName: { sources: ["og:site_name"], max: 100 },
} as const;

export type MetaField = keyof typeof META_FIELDS;

export const INTERSTITIAL_TITLES = [
  "just a moment",
  "attention required",
  "access denied",
  "are you a robot",
  "one more step",
  "verifying",
  "please wait",
  "checking your browser",
  "403 forbidden",
  "404 not found",
  "502 bad gateway",
  "503 service",
  "error",
] as const;
