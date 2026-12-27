"use client";

import { useState } from "react";
import { Folder, FolderPlus, Unlink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { NewStackDialog } from "@/components/NewStackDialog";
import { useDeleteGroup, useUpdateGroup } from "@/hooks/useGroup";
import { ItemCard } from "./ItemCard";
import type { Item } from "@/types/content-type";

export interface Stack {
  id: string;
  name: string;
  items: Item[];
}

const Body = ({
  stack,
  onOpenItem,
  onEditItem,
  onClose,
}: {
  stack: Stack;
  onOpenItem: (item: Item) => void;
  onEditItem: (item: Item) => void;
  onClose: () => void;
}) => {
  const updateGroup = useUpdateGroup();
  const deleteGroup = useDeleteGroup();
  const [name, setName] = useState(stack.name);
  const [addOpen, setAddOpen] = useState(false);

  const commitName = () => {
    const next = name.trim();
    if (!next) {
      setName(stack.name);
      return;
    }
    if (next !== stack.name) updateGroup.mutate({ id: stack.id, name: next });
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b px-5 py-3.5 pr-12">
        <Folder className="size-4 shrink-0 text-muted-foreground" />
        <DialogTitle className="sr-only">{stack.name}</DialogTitle>
        <DialogDescription className="sr-only">
          Cards in this folder
        </DialogDescription>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          maxLength={60}
          aria-label="Folder name"
          className="min-w-0 flex-1 rounded bg-transparent text-sm font-medium outline-none focus:ring-2 focus:ring-ring"
        />
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {stack.items.length} items
        </span>
      </div>

      <div className="overflow-y-auto p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {stack.items.map((item) => (
            <div key={item.id} className="relative">
              <ItemCard item={item} onOpen={onOpenItem} onEdit={onEditItem} />
              <button
                type="button"
                title="Remove from folder"
                aria-label="Remove from folder"
                disabled={updateGroup.isPending}
                onClick={() =>
                  updateGroup.mutate({
                    id: stack.id,
                    removeItemIds: [item.id],
                  })
                }
                className="absolute right-2 top-2 z-10 flex size-6 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between border-t px-5 py-3">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setAddOpen(true)}
          className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
        >
          <FolderPlus className="size-3.5" />
          Add cards
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={deleteGroup.isPending}
          onClick={() => deleteGroup.mutate(stack.id, { onSuccess: onClose })}
          className="h-8 gap-1.5 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-destructive"
        >
          <Unlink className="size-3.5" />
          Ungroup
        </Button>
      </div>

      <NewStackDialog stack={stack} open={addOpen} onOpenChange={setAddOpen} />
    </>
  );
};

export const StackDialog = ({
  stack,
  open,
  onOpenChange,
  onOpenItem,
  onEditItem,
}: {
  stack: Stack | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenItem: (item: Item) => void;
  onEditItem: (item: Item) => void;
}) => (
  <Dialog open={open && !!stack} onOpenChange={onOpenChange}>
    <DialogContent
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        (event.currentTarget as HTMLElement).focus();
      }}
      className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-w-3xl"
    >
      {stack && (
        <Body
          key={`${stack.id}:${stack.name}`}
          stack={stack}
          onOpenItem={onOpenItem}
          onEditItem={onEditItem}
          onClose={() => onOpenChange(false)}
        />
      )}
    </DialogContent>
  </Dialog>
);
