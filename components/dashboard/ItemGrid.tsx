"use client";

import { Inbox, RefreshCw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ItemCard } from "./ItemCard";
import { StackCard } from "./StackCard";
import { groupItems } from "./groupItems";
import type { Item } from "@/types/content-type";

const GRID =
  "grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export const ItemGridSkeleton = () => (
  <div className={GRID}>
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="overflow-hidden rounded-xl border bg-card">
        <Skeleton className="aspect-video w-full rounded-none" />
        <div className="space-y-2 px-3.5 py-3">
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-2.5 w-2/5" />
        </div>
      </div>
    ))}
  </div>
);

export const ItemGridError = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex flex-col items-center gap-2 py-24 text-center">
    <p className="text-xs font-medium">Couldn&rsquo;t load your items</p>
    <p className="max-w-xs text-[11px] text-muted-foreground">
      Something went wrong while fetching your library.
    </p>
    <Button
      variant="outline"
      size="sm"
      onClick={onRetry}
      className="mt-1 h-7 gap-1.5 rounded-lg text-xs"
    >
      <RefreshCw className="size-3" />
      Try again
    </Button>
  </div>
);

export const ItemGridEmpty = ({
  filtered,
  spaceEmpty = false,
  onClear,
}: {
  filtered: boolean;
  spaceEmpty?: boolean;
  onClear: () => void;
}) => {
  const showFiltered = filtered && !spaceEmpty;
  const Icon = showFiltered ? SearchX : Inbox;
  return (
    <div className="flex flex-col items-center gap-2 py-24 text-center">
      <div className="flex size-9 items-center justify-center rounded-full border bg-card">
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <p className="text-xs font-medium">
        {spaceEmpty
          ? "This space is empty"
          : showFiltered
            ? "Nothing matches"
            : "Nothing saved yet"}
      </p>
      <p className="max-w-xs text-[11px] text-muted-foreground">
        {spaceEmpty
          ? "Paste a link above, or add saved items to it from their ⋯ menu."
          : showFiltered
            ? "Try a different search or clear your filters."
            : "Paste a link above or use Add to save your first item."}
      </p>
      {showFiltered && (
        <Button
          variant="outline"
          size="sm"
          onClick={onClear}
          className="mt-1 h-7 rounded-lg text-xs"
        >
          Clear filters
        </Button>
      )}
    </div>
  );
};

export const ItemGrid = ({
  items,
  onOpen,
  onEdit,
  onOpenStack,
  flat = false,
  readOnly = false,
}: {
  items: Item[];
  onOpen: (item: Item) => void;
  onEdit?: (item: Item) => void;
  onOpenStack?: (stackId: string) => void;
  flat?: boolean;
  readOnly?: boolean;
}) => {
  const entries = groupItems(items, flat || !onOpenStack);
  const stackIds = entries.flatMap((entry) =>
    entry.kind === "stack" ? [entry.id] : [],
  );

  return (
    <div className={GRID}>
      {entries.map((entry) =>
        entry.kind === "stack" ? (
          <StackCard
            key={`stack-${entry.id}`}
            name={entry.name}
            items={entry.items}
            index={stackIds.indexOf(entry.id) + 1}
            onOpen={() => onOpenStack?.(entry.id)}
          />
        ) : (
          <ItemCard
            key={entry.item.id}
            item={entry.item}
            onOpen={onOpen}
            onEdit={onEdit}
            readOnly={readOnly}
          />
        ),
      )}
    </div>
  );
};
