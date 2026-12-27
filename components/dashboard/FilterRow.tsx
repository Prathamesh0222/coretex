"use client";

import { useState } from "react";
import { Check, ChevronDown, FolderPlus, LayoutGrid, Plus } from "lucide-react";
import { CreateSpaceDialog } from "@/components/CreateSpaceDialog";
import { NewStackDialog } from "@/components/NewStackDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CategoryKey } from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import { useMenuDialog } from "@/hooks/useMenuDialog";
import { useSpaces } from "@/hooks/useSpace";
import { CategoryTabs } from "./CategoryTabs";

interface FilterRowProps {
  category: CategoryKey;
  onCategoryChange: (key: CategoryKey) => void;
  spaceId: string | null;
  onSpaceChange: (id: string | null) => void;
  counts: Record<CategoryKey, number>;
}

export const FilterRow = ({
  category,
  onCategoryChange,
  spaceId,
  onSpaceChange,
  counts,
}: FilterRowProps) => {
  const { data: spaces } = useSpaces();
  const [createOpen, setCreateOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const menu = useMenuDialog();
  const activeSpace = spaces?.find((space) => space.id === spaceId);

  return (
    <div className="flex items-center gap-3">
      <div className="flex min-w-0 flex-1 items-center overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] [scrollbar-width:none] sm:[mask-image:none] [&::-webkit-scrollbar]:hidden">
        <CategoryTabs
          category={category}
          onChange={onCategoryChange}
          counts={counts}
        />
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="New folder"
          title="New folder"
          onClick={() => setFolderOpen(true)}
          className="flex h-6 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FolderPlus className="size-3" />
          <span className="hidden sm:inline">New folder</span>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Choose a space"
              className={cn(
                "flex h-6 items-center gap-1.5 rounded-md px-2 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted",
                activeSpace
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <LayoutGrid className="size-3" />
              <span className="max-w-[6rem] truncate sm:max-w-[10rem]">
                {activeSpace ? activeSpace.name : "Spaces"}
              </span>
              <ChevronDown className="size-3 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56"
            {...menu.contentProps}
          >
            <DropdownMenuItem
              onSelect={() => onSpaceChange(null)}
              className="cursor-pointer text-xs"
            >
              <span className="flex-1">All items</span>
              {!spaceId && <Check className="size-3.5" />}
            </DropdownMenuItem>

            {spaces && spaces.length > 0 && <DropdownMenuSeparator />}
            <div className="max-h-64 overflow-y-auto">
              {spaces?.map((space) => (
                <DropdownMenuItem
                  key={space.id}
                  onSelect={() => onSpaceChange(space.id)}
                  className="cursor-pointer text-xs"
                >
                  <span className="min-w-0 flex-1 truncate">{space.name}</span>
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {space._count?.items ?? 0}
                  </span>
                  {space.id === spaceId && <Check className="size-3.5" />}
                </DropdownMenuItem>
              ))}
            </div>

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => menu.openDialog(() => setCreateOpen(true))}
              className="cursor-pointer text-xs"
            >
              <Plus className="size-3.5" />
              New space
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <NewStackDialog open={folderOpen} onOpenChange={setFolderOpen} />
        <CreateSpaceDialog open={createOpen} onOpenChange={setCreateOpen} />
      </div>
    </div>
  );
};
