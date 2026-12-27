export const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 30;

export const cleanTag = (raw: string) =>
  raw.trim().replace(/^#/, "").slice(0, MAX_TAG_LENGTH).trim();

export const sameTag = (a: string, b: string) =>
  a.toLowerCase() === b.toLowerCase();

export function combineTags(suggested: string[], own: string[]): string[] {
  const result: string[] = [];
  for (const tag of suggested.map(cleanTag)) {
    if (result.length + own.length >= MAX_TAGS) break;
    if (tag && ![...own, ...result].some((other) => sameTag(other, tag))) {
      result.push(tag);
    }
  }
  return [...result, ...own];
}
