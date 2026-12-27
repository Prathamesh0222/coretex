import { INTERSTITIAL_TITLES, META_FIELDS, type MetaField } from "./config";

export type LinkMetadata = {
  title: string | null;
  description: string | null;
  image: string | null;
  siteName: string | null;
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeNumeric(entity: string): string | null {
  const isHex = entity[1].toLowerCase() === "x";
  const code = parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
  const valid = Number.isFinite(code) && code > 0 && code <= 0x10ffff;
  return valid ? String.fromCodePoint(code) : null;
}

function decodeEntities(value: string): string {
  return value.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match, entity: string) => {
      switch (entity[0]) {
        case "#":
          return decodeNumeric(entity) ?? match;
        default:
          return ENTITIES[entity.toLowerCase()] ?? match;
      }
    },
  );
}

function clean(value: string | undefined, max: number): string | null {
  if (!value) return null;
  const text = decodeEntities(value).replace(/\s+/g, " ").trim();
  return text ? text.slice(0, max) : null;
}

type Attributes = Record<string, string>;

function parseAttributes(source: string): Attributes {
  const attrs: Attributes = {};
  const pattern =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;

  for (const [, name, double, single, bare] of source.matchAll(pattern)) {
    attrs[name.toLowerCase()] = double ?? single ?? bare ?? "";
  }
  return attrs;
}

const readMetaTags = (html: string): Attributes[] =>
  [...html.matchAll(/<meta\s+([^>]*?)\/?>/gi)].map(([, attrs]) =>
    parseAttributes(attrs),
  );

function firstMeta(
  tags: Attributes[],
  names: readonly string[],
): string | undefined {
  for (const name of names) {
    const tag = tags.find(
      (attrs) =>
        (attrs.property ?? attrs.name ?? "").toLowerCase() === name &&
        attrs.content,
    );
    if (tag) return tag.content;
  }
  return undefined;
}

function isInterstitial(title: string): boolean {
  const lower = title.toLowerCase();
  return INTERSTITIAL_TITLES.some(
    (phrase) =>
      lower.startsWith(phrase) && !/\w/.test(lower.charAt(phrase.length)),
  );
}

function resolveImage(raw: string | undefined, pageUrl: URL): string | null {
  if (!raw) return null;
  try {
    const url = new URL(decodeEntities(raw), pageUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    url.protocol = "https:";
    return url.toString().slice(0, META_FIELDS.image.max);
  } catch {
    return null;
  }
}

export function parseMetadata(html: string, pageUrl: URL): LinkMetadata {
  const tags = readMetaTags(html);
  const meta = (field: MetaField) =>
    firstMeta(tags, META_FIELDS[field].sources);

  const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const title = clean(meta("title") ?? titleTag, META_FIELDS.title.max);

  return {
    title: title && !isInterstitial(title) ? title : null,
    description: clean(meta("description"), META_FIELDS.description.max),
    image: resolveImage(meta("image"), pageUrl),
    siteName:
      clean(meta("siteName"), META_FIELDS.siteName.max) ??
      pageUrl.hostname.replace(/^www\./, ""),
  };
}
