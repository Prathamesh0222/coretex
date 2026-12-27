import type { Item } from "@/types/content-type";

export type GridEntry =
  | { kind: "item"; item: Item }
  | { kind: "stack"; id: string; name: string; items: Item[] };

export function groupItems(items: Item[], flat = false): GridEntry[] {
  if (flat) return items.map((item) => ({ kind: "item", item }));

  const entries: GridEntry[] = [];
  const stacks = new Map<string, Extract<GridEntry, { kind: "stack" }>>();

  for (const item of items) {
    if (!item.group) {
      entries.push({ kind: "item", item });
      continue;
    }
    const existing = stacks.get(item.group.id);
    if (existing) {
      existing.items.push(item);
    } else {
      const stack = {
        kind: "stack" as const,
        id: item.group.id,
        name: item.group.name,
        items: [item],
      };
      stacks.set(item.group.id, stack);
      entries.push(stack);
    }
  }
  return entries;
}
