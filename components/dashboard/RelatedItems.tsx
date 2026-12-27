"use client";

import { LoaderCircle } from "lucide-react";
import { ItemGrid } from "./ItemGrid";
import type { Item } from "@/types/content-type";

export const RelatedItems = ({
  items,
  isSearching,
  isError,
  onOpen,
  onEdit,
}: {
  items: Item[];
  isSearching: boolean;
  isError: boolean;
  onOpen: (item: Item) => void;
  onEdit: (item: Item) => void;
}) => {
  if (!isSearching && !isError && items.length === 0) return null;

  return (
    <section aria-label="Related by meaning" className="space-y-3 pt-2">
      <h2
        role="status"
        className="flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        {isError
          ? "Search by meaning is unavailable right now. Exact matches still work."
          : "Related by meaning"}
        {isSearching && (
          <LoaderCircle
            aria-label="Searching"
            className="size-3 animate-spin"
          />
        )}
      </h2>
      {items.length > 0 && (
        <ItemGrid items={items} onOpen={onOpen} onEdit={onEdit} flat />
      )}
    </section>
  );
};
