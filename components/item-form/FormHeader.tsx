"use client";

import { FileText, Link2 } from "lucide-react";
import { ITEM_META } from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import type { ItemType } from "@/types/content-type";
import type { FormMode } from "./useItemForm";

const MODES = [
  { key: "link", label: "Link", icon: Link2 },
  { key: "note", label: "Note", icon: FileText },
] as const;

const EditHeading = ({ type }: { type: ItemType }) => {
  const { icon: Icon, label } = ITEM_META[type];
  return (
    <div className="flex h-7 items-center gap-2 text-xs font-medium">
      <Icon className="size-3.5 text-muted-foreground" />
      Edit {type === "NOTE" ? "note" : label}
    </div>
  );
};

export const FormHeader = ({
  editingType,
  mode,
  onModeChange,
  disabled,
}: {
  editingType?: ItemType;
  mode: FormMode;
  onModeChange: (mode: FormMode) => void;
  disabled: boolean;
}) => (
  <div className="flex h-11 items-end px-5">
    {editingType ? (
      <EditHeading type={editingType} />
    ) : (
      <div
        role="tablist"
        aria-label="Item kind"
        className="inline-flex rounded-lg bg-muted p-0.5"
      >
        {MODES.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            disabled={disabled}
            onClick={() => onModeChange(key)}
            className={cn(
              "flex h-6 items-center gap-1.5 rounded-md px-2.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              mode === key
                ? "bg-background font-medium text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3" />
            {label}
          </button>
        ))}
      </div>
    )}
  </div>
);
