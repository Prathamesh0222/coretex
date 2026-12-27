"use client";

import { useMemo, useState } from "react";
import { Check, FolderPlus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useContent } from "@/hooks/useContent";
import { useCreateGroup, useUpdateGroup } from "@/hooks/useGroup";
import { focusFirstField } from "@/hooks/useMenuDialog";
import { ITEM_META } from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import type { Item } from "@/types/content-type";

const MAX_ITEMS = 50;

const Body = ({
  item: initialItem,
  stack,
  onDone,
}: {
  item?: Item;
  stack?: { id: string; name: string };
  onDone: () => void;
}) => {
  const { data: items } = useContent();
  const createGroup = useCreateGroup();
  const updateGroup = useUpdateGroup();
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialItem ? [initialItem.id] : []),
  );

  const stackId = stack?.id;
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter(
      (item) =>
        (!stackId || item.groupId !== stackId) &&
        (!q || item.title.toLowerCase().includes(q)),
    );
  }, [items, query, stackId]);

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else if (next.size < MAX_ITEMS) next.add(id);
      return next;
    });
  };

  const full = selected.size >= MAX_ITEMS;
  const pending = createGroup.isPending || updateGroup.isPending;
  const canSubmit = stack
    ? selected.size >= 1
    : name.trim().length > 0 && selected.size >= 2;

  const submit = () => {
    const ids = [...selected];
    if (stack) {
      updateGroup.mutate(
        { id: stack.id, addItemIds: ids },
        { onSuccess: onDone },
      );
    } else {
      createGroup.mutate(
        { name: name.trim(), itemIds: ids },
        { onSuccess: onDone },
      );
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-sm">
          <FolderPlus className="size-4 shrink-0" />
          <span className="min-w-0 truncate">
            {stack ? `Add cards to ${stack.name}` : "New folder"}
          </span>
        </DialogTitle>
        <DialogDescription className="text-xs">
          {stack
            ? "Pick the cards to add. Cards in another folder will move here."
            : "Name it and pick at least two cards. Cards in another folder will move here."}
        </DialogDescription>
      </DialogHeader>

      {!stack && (
        <Input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="Folder name, e.g. Coretex project"
          aria-label="Folder name"
          className="h-8 text-xs"
        />
      )}

      <div className="flex h-8 items-center gap-2 rounded-md border px-2.5">
        <Search className="size-3.5 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your cards"
          aria-label="Search your cards"
          className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="max-h-56 space-y-0.5 overflow-y-auto rounded-md border p-1">
        {list.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No cards found
          </p>
        ) : (
          list.map((item) => {
            const Icon = ITEM_META[item.type].icon;
            const on = selected.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                disabled={full && !on}
                onClick={() => toggle(item.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-muted disabled:opacity-50",
                  on && "bg-muted/60",
                )}
              >
                <span
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded border",
                    on && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {on && <Check className="size-3" />}
                </span>
                <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
                {item.group && (
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    in {item.group.name}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      <DialogFooter className="items-center sm:justify-between">
        <span className="text-[11px] text-muted-foreground">
          {selected.size} selected{full && ` (max ${MAX_ITEMS} at a time)`}
        </span>
        <Button
          size="sm"
          className="text-xs"
          disabled={!canSubmit || pending}
          onClick={submit}
        >
          {stack
            ? pending
              ? "Adding..."
              : "Add cards"
            : pending
              ? "Creating..."
              : "Create folder"}
        </Button>
      </DialogFooter>
    </>
  );
};

export const NewStackDialog = ({
  item,
  stack,
  open,
  onOpenChange,
}: {
  item?: Item;
  stack?: { id: string; name: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md" onOpenAutoFocus={focusFirstField}>
      {open && (
        <Body item={item} stack={stack} onDone={() => onOpenChange(false)} />
      )}
    </DialogContent>
  </Dialog>
);
