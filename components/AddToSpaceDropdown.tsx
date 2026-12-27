import { useMemo, useState } from "react";
import { FolderPlus, MoreHorizontal, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAddToSpace, useRemoveFromSpace, useSpaces } from "@/hooks/useSpace";
import { removeContent, useContent } from "@/hooks/useContent";
import { useUpdateGroup } from "@/hooks/useGroup";
import { NewStackDialog } from "@/components/NewStackDialog";
import { useMenuDialog } from "@/hooks/useMenuDialog";
import type { Item } from "@/types/content-type";

export const AddToSpaceDropdown = ({
  item,
  triggerClassName,
}: {
  item: Item;
  triggerClassName?: string;
}) => {
  const { data: spaces, isLoading } = useSpaces();
  const addToSpace = useAddToSpace();
  const removeFromSpace = useRemoveFromSpace();
  const { data: allItems } = useContent();
  const updateGroup = useUpdateGroup();
  const [stackOpen, setStackOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const menu = useMenuDialog();

  const stacks = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    for (const i of allItems ?? []) {
      if (i.group) map.set(i.group.id, i.group);
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [allItems]);

  const memberOf = new Set(item.spaces.map((s) => s.spaceId));
  const busy = addToSpace.isPending || removeFromSpace.isPending;

  const toggle = (spaceId: string, isMember: boolean) => {
    const vars = { spaceId, itemIds: [item.id] };
    if (isMember) removeFromSpace.mutate(vars);
    else addToSpace.mutate(vars);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await removeContent(item.id);
    setDeleting(false);
    setConfirmOpen(false);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Item actions"
            className={
              triggerClassName ??
              "flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted"
            }
          >
            <MoreHorizontal className="size-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-52"
          {...menu.contentProps}
        >
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            Spaces
          </DropdownMenuLabel>
          {isLoading ? (
            <DropdownMenuItem disabled>Loading...</DropdownMenuItem>
          ) : spaces && spaces.length > 0 ? (
            spaces.map((space) => {
              const isMember = memberOf.has(space.id);
              return (
                <DropdownMenuCheckboxItem
                  key={space.id}
                  checked={isMember}
                  disabled={busy}
                  onSelect={(e) => {
                    e.preventDefault();
                    toggle(space.id, isMember);
                  }}
                  className="cursor-pointer text-xs"
                >
                  <span className="truncate">{space.name}</span>
                </DropdownMenuCheckboxItem>
              );
            })
          ) : (
            <DropdownMenuItem disabled>No spaces yet</DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            Folder
          </DropdownMenuLabel>
          {stacks.map((stack) => {
            const isMember = item.groupId === stack.id;
            return (
              <DropdownMenuCheckboxItem
                key={stack.id}
                checked={isMember}
                disabled={updateGroup.isPending}
                onSelect={(e) => {
                  e.preventDefault();
                  updateGroup.mutate(
                    isMember
                      ? { id: stack.id, removeItemIds: [item.id] }
                      : { id: stack.id, addItemIds: [item.id] },
                  );
                }}
                className="cursor-pointer text-xs"
              >
                <span className="truncate">{stack.name}</span>
              </DropdownMenuCheckboxItem>
            );
          })}
          <DropdownMenuItem
            onSelect={() => menu.openDialog(() => setStackOpen(true))}
            className="cursor-pointer text-xs"
          >
            <FolderPlus />
            New folder…
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => menu.openDialog(() => setConfirmOpen(true))}
            className="cursor-pointer text-xs text-destructive focus:text-destructive"
          >
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <NewStackDialog
        item={item}
        open={stackOpen}
        onOpenChange={setStackOpen}
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this item?</DialogTitle>
            <DialogDescription>
              &ldquo;{item.title}&rdquo; will be permanently removed. This
              can&rsquo;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
