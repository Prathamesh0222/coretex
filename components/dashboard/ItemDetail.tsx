"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  LayoutGrid,
  LoaderCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { LinkPreview } from "@/components/LinkPreview";
import { NoteViewer } from "@/components/NoteViewer";
import { removeContent } from "@/hooks/useContent";
import { useSpaces } from "@/hooks/useSpace";
import { ITEM_META, getHostname } from "@/lib/item-meta";
import type { Item } from "@/types/content-type";

const longDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const Body = ({
  item,
  onEdit,
  onClose,
  readOnly,
}: {
  item: Item;
  onEdit?: (item: Item) => void;
  onClose: () => void;
  readOnly: boolean;
}) => {
  const { data: spaces } = useSpaces(!readOnly);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const meta = ITEM_META[item.type];
  const Icon = meta.icon;
  const host = getHostname(item.url);
  const spaceNames = item.spaces
    .map((s) => spaces?.find((space) => space.id === s.spaceId)?.name)
    .filter((name): name is string => !!name);
  const hasMedia = item.type !== "NOTE" && !!item.url;

  const handleDelete = async () => {
    setDeleting(true);
    await removeContent(item.id);
    setDeleting(false);
    onClose();
  };

  return (
    <>
      <DialogTitle className="sr-only">{item.title}</DialogTitle>
      <DialogDescription className="sr-only">Item details</DialogDescription>

      <div className="overflow-y-auto">
        {hasMedia && (
          <LinkPreview
            url={item.url!}
            type={item.type}
            image={item.metadata?.image}
            large
          />
        )}

        <div className="space-y-4 px-5 py-4">
          <div className="space-y-1.5">
            <h2 className="pr-6 text-sm font-medium leading-snug">
              {item.title}
            </h2>
            <p className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground">
              <Icon className="size-3" />
              {meta.label}
              <span aria-hidden className="opacity-40">
                ·
              </span>
              {longDate(item.createdAt)}
              {host && (
                <>
                  <span aria-hidden className="opacity-40">
                    ·
                  </span>
                  {host}
                </>
              )}
            </p>
          </div>

          {item.type === "NOTE" ? (
            <NoteViewer content={item.content} fallbackText={item.text} />
          ) : (
            // A tweet's summary just repeats the tweet shown above.
            item.type !== "TWITTER" &&
            item.summary && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {item.summary}
              </p>
            )
          )}

          {(item.tags.length > 0 || spaceNames.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(({ tag }) => (
                <span
                  key={tag.id}
                  className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] text-primary"
                >
                  {tag.name}
                </span>
              ))}
              {spaceNames.map((name) => (
                <span
                  key={name}
                  className="flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] text-muted-foreground"
                >
                  <LayoutGrid className="size-3" />
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        className={`flex items-center gap-3 border-t px-5 py-3 ${
          readOnly ? "justify-end" : "justify-between"
        }`}
      >
        {!readOnly &&
          (confirming ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Delete this item?
              </span>
              <Button
                size="sm"
                variant="destructive"
                disabled={deleting}
                onClick={handleDelete}
                className="h-7 rounded-lg px-2.5 text-xs"
              >
                {deleting ? (
                  <LoaderCircle className="size-3 animate-spin" />
                ) : (
                  "Delete"
                )}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirming(false)}
                className="h-7 rounded-lg px-2.5 text-xs"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirming(true)}
              className="h-8 gap-1.5 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
              Delete
            </Button>
          ))}

        <div className="flex items-center gap-2">
          {item.url && (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 rounded-lg px-3 text-xs"
            >
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                Open original
                <ArrowUpRight className="size-3.5" />
              </a>
            </Button>
          )}
          {!readOnly && onEdit && (
            <Button
              size="sm"
              onClick={() => onEdit(item)}
              className="h-8 gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          )}
        </div>
      </div>
    </>
  );
};

export const ItemDetail = ({
  item,
  open,
  onOpenChange,
  onEdit,
  readOnly = false,
}: {
  item: Item | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (item: Item) => void;
  readOnly?: boolean;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[90dvh] grid-rows-[minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-w-2xl">
      {item && (
        <Body
          key={item.id}
          item={item}
          onEdit={onEdit}
          readOnly={readOnly}
          onClose={() => onOpenChange(false)}
        />
      )}
    </DialogContent>
  </Dialog>
);
