"use client";

import { ChevronDown } from "lucide-react";
import { useSpaces } from "@/hooks/useSpace";
import { cn } from "@/lib/utils";

const focusRing =
  "outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring";

export const SpacePicker = ({
  selected,
  open,
  onToggle,
}: {
  selected: string[];
  open: boolean;
  onToggle: () => void;
}) => {
  const { data: spaces } = useSpaces();
  if (!spaces?.length) return null;

  const chosen = spaces.filter((space) => selected.includes(space.id));
  const label =
    chosen.length === 0
      ? "Library"
      : chosen.length === 1
        ? chosen[0].name
        : `${chosen.length} spaces`;

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className={cn(
        "flex h-8 min-w-0 max-w-full items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground",
        focusRing,
      )}
    >
      <span className="shrink-0">Save to:</span>
      <span className="max-w-36 truncate text-foreground">{label}</span>
      <ChevronDown
        className={cn(
          "size-3 shrink-0 transition-transform",
          open && "rotate-180",
        )}
      />
    </button>
  );
};

export const SpaceOptions = ({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (spaceIds: string[]) => void;
}) => {
  const { data: spaces } = useSpaces();

  return (
    <div
      role="group"
      aria-label="Spaces"
      className="mb-2 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto p-0.5"
    >
      {spaces?.map((space) => {
        const active = selected.includes(space.id);
        return (
          <button
            key={space.id}
            type="button"
            aria-pressed={active}
            onClick={() =>
              onChange(
                active
                  ? selected.filter((id) => id !== space.id)
                  : [...selected, space.id],
              )
            }
            className={cn(
              "h-6 max-w-48 truncate rounded-md border px-2 text-[11px]",
              focusRing,
              active
                ? "border-primary bg-primary/10 font-medium text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {space.name}
          </button>
        );
      })}
    </div>
  );
};
