"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ItemDialog } from "@/components/item-form/ItemDialog";
import { useContent } from "@/hooks/useContent";
import { useDashboardFilters } from "@/hooks/useDashboardFilters";
import { useSearch } from "@/hooks/useSearch";
import { useDeleteSpace, useSpaces } from "@/hooks/useSpace";
import {
  CATEGORIES,
  CategoryKey,
  matchesSearch,
  topTags,
  typesInCategory,
} from "@/lib/item-meta";
import { FilterRow } from "./FilterRow";
import {
  ItemGrid,
  ItemGridEmpty,
  ItemGridError,
  ItemGridSkeleton,
} from "./ItemGrid";
import { ItemDetail } from "./ItemDetail";
import { QuickAdd } from "./QuickAdd";
import { Rediscover } from "./Rediscover";
import { RelatedItems } from "./RelatedItems";
import { StackDialog } from "./StackDialog";
import { TopBar } from "./TopBar";

export const DashboardView = () => {
  const filters = useDashboardFilters();
  const { category, spaceId, query } = filters;

  const { data: items, isLoading, isError, refetch } = useContent();
  const { data: spaces } = useSpaces();
  const deleteSpace = useDeleteSpace();

  const activeSpace = spaces?.find((space) => space.id === spaceId);

  const [viewingId, setViewingId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addText, setAddText] = useState("");
  const [returnToId, setReturnToId] = useState<string | null>(null);
  const viewing = items?.find((item) => item.id === viewingId) ?? null;
  const editing = items?.find((item) => item.id === editingId) ?? null;

  const [stackId, setStackId] = useState<string | null>(null);
  const [stackOpen, setStackOpen] = useState(false);
  const [returnToStack, setReturnToStack] = useState(false);
  const openStack = useMemo(() => {
    if (!stackId) return null;
    const members = (items ?? []).filter((item) => item.group?.id === stackId);
    const first = members[0];
    return first?.group
      ? { id: first.group.id, name: first.group.name, items: members }
      : null;
  }, [items, stackId]);

  const openView = (item: { id: string }) => {
    setViewingId(item.id);
    setViewOpen(true);
  };

  const openViewFromStack = (item: { id: string }) => {
    setStackOpen(false);
    setReturnToStack(true);
    openView(item);
  };

  const handleViewChange = (open: boolean) => {
    setViewOpen(open);
    if (!open && returnToStack) {
      setReturnToStack(false);
      setStackOpen(true);
    }
  };

  const openAdd = (text = "") => {
    setAddText(text);
    setAddOpen(true);
  };

  const openEdit = (item: { id: string }, fromDetail = false) => {
    setViewOpen(false);
    setReturnToId(fromDetail ? item.id : null);
    setEditingId(item.id);
    setEditOpen(true);
  };

  const scoped = useMemo(
    () =>
      (items ?? []).filter(
        (item) =>
          (!spaceId || item.spaces.some((s) => s.spaceId === spaceId)) &&
          matchesSearch(item, query),
      ),
    [items, spaceId, query],
  );

  const counts = useMemo(() => {
    const result = {} as Record<CategoryKey, number>;
    for (const { key, match } of CATEGORIES) {
      result[key] = scoped.filter((item) => match(item.type)).length;
    }
    return result;
  }, [scoped]);

  const visible = useMemo(() => {
    const current = CATEGORIES.find((c) => c.key === category);
    return current ? scoped.filter((item) => current.match(item.type)) : scoped;
  }, [scoped, category]);

  const search = useSearch({
    query,
    types: typesInCategory(category),
    spaceId,
  });
  const related = useMemo(() => {
    const byId = new Map((items ?? []).map((item) => [item.id, item]));
    const exact = new Set(visible.map((item) => item.id));
    return search.matches.flatMap(({ id }) => {
      const item = byId.get(id);
      return item && !exact.has(id) ? [item] : [];
    });
  }, [items, visible, search.matches]);

  const suggestions = useMemo(() => topTags(items ?? [], 5), [items]);

  const isFiltered = category !== "all" || !!spaceId || !!query;

  return (
    <div className="min-h-screen bg-background">
      <TopBar
        query={query}
        onQueryChange={filters.setQuery}
        spaceId={spaceId}
        suggestions={suggestions}
        onAdd={() => openAdd()}
      />

      <main className="mx-auto max-w-7xl space-y-4 px-4 pb-16 pt-4 sm:px-6">
        <FilterRow
          category={category}
          onCategoryChange={filters.setCategory}
          spaceId={spaceId}
          onSpaceChange={filters.setSpace}
          counts={counts}
        />

        {activeSpace ? (
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="truncate text-[13px] font-medium">
                {activeSpace.name}
              </h1>
              {activeSpace.description && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {activeSpace.description}
                </p>
              )}
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 shrink-0 gap-1.5 rounded-lg text-xs text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3" />
                  Delete space
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-sm">
                    Delete this space?
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    The space is removed. Your saved items stay in your library.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="text-xs"
                    disabled={deleteSpace.isPending}
                    onClick={() =>
                      deleteSpace.mutate(activeSpace.id, {
                        onSuccess: () => filters.setSpace(null),
                      })
                    }
                  >
                    {deleteSpace.isPending ? "Deleting..." : "Delete space"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        ) : null}

        {!query && (
          <QuickAdd
            spaceId={spaceId}
            onView={openView}
            onNote={openAdd}
            onCreated={(item, needsTitle) => {
              if (needsTitle) openEdit(item);
            }}
          />
        )}

        {items && !isFiltered && (
          <Rediscover items={items} onOpen={openView} />
        )}

        {isLoading ? (
          <ItemGridSkeleton />
        ) : isError ? (
          <ItemGridError onRetry={() => refetch()} />
        ) : visible.length === 0 ? (
          !search.isSearching &&
          related.length === 0 && (
            <ItemGridEmpty
              filtered={isFiltered}
              spaceEmpty={!!spaceId && category === "all" && !query}
              onClear={filters.reset}
            />
          )
        ) : (
          <ItemGrid
            items={visible}
            onOpen={openView}
            onEdit={(item) => openEdit(item)}
            flat={!!query}
            onOpenStack={(id) => {
              setStackId(id);
              setStackOpen(true);
            }}
          />
        )}

        {!isLoading && !isError && (
          <RelatedItems
            items={related}
            isSearching={search.isSearching}
            isError={search.isError}
            onOpen={openView}
            onEdit={(item) => openEdit(item)}
          />
        )}
      </main>

      <StackDialog
        stack={openStack}
        open={stackOpen}
        onOpenChange={setStackOpen}
        onOpenItem={openViewFromStack}
        onEditItem={(item) => {
          setStackOpen(false);
          openEdit(item);
        }}
      />
      <ItemDetail
        item={viewing}
        open={viewOpen}
        onOpenChange={handleViewChange}
        onEdit={(item) => openEdit(item, true)}
      />
      <ItemDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultSpaceId={spaceId}
        initialText={addText}
        onOpenItem={openView}
      />
      <ItemDialog
        item={editing}
        open={editOpen}
        onOpenChange={(open) => {
          if (open) return;
          setEditOpen(false);
          if (returnToId) {
            setViewingId(returnToId);
            setViewOpen(true);
          }
          setReturnToId(null);
        }}
      />
    </div>
  );
};
