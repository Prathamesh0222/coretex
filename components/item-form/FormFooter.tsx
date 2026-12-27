"use client";

import { useState, type Ref } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SpaceOptions, SpacePicker } from "./SpacePicker";

export const FormFooter = ({
  isEdit,
  hidden,
  busy,
  problem,
  confirming,
  onKeepEditing,
  onDiscard,
  spaceIds,
  onSpacesChange,
  saveButton,
  onCancel,
  onSave,
}: {
  isEdit: boolean;
  hidden: boolean;
  busy: boolean;
  problem: string | null;
  confirming: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
  spaceIds: string[];
  onSpacesChange: (spaceIds: string[]) => void;
  saveButton: Ref<HTMLButtonElement>;
  onCancel: () => void;
  onSave: () => void;
}) => {
  const [spacesOpen, setSpacesOpen] = useState(false);

  return (
    <div className={cn("border-t px-5 py-3", hidden && "hidden")}>
      {confirming ? (
        <div
          key="confirm"
          className="flex h-8 items-center justify-between gap-3"
        >
          <p role="alert" className="text-xs">
            Discard {isEdit ? "your changes" : "this"}?
          </p>
          <div className="flex items-center gap-2">
            <Button
              autoFocus
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg px-3 text-xs"
              onClick={onKeepEditing}
            >
              Keep editing
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="h-8 rounded-lg px-3 text-xs"
              onClick={onDiscard}
            >
              Discard
            </Button>
          </div>
        </div>
      ) : (
        <>
          {problem && (
            <p role="alert" className="mb-2 text-[11px] text-destructive">
              {problem}
            </p>
          )}
          {spacesOpen && (
            <SpaceOptions
              selected={spaceIds}
              onChange={onSpacesChange}
            />
          )}
          <div className="flex items-center justify-between gap-3">
            <div className="-ml-2 min-w-0">
              <SpacePicker
                selected={spaceIds}
                open={spacesOpen}
                onToggle={() => setSpacesOpen(!spacesOpen)}
              />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg px-3 text-xs"
                onClick={onCancel}
              >
                Cancel
              </Button>
              <Button
                ref={saveButton}
                size="sm"
                title="Ctrl+Enter"
                aria-busy={busy}
                onClick={onSave}
                className="h-8 min-w-16 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                {busy ? (
                  <>
                    <LoaderCircle className="size-3.5 animate-spin" />
                    <span className="sr-only">Saving</span>
                  </>
                ) : isEdit ? (
                  "Save changes"
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
