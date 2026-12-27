import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LayoutGrid, LoaderCircle, Plus } from "lucide-react";
import { useState } from "react";
import { focusFirstField } from "@/hooks/useMenuDialog";
import { useCreateSpace } from "@/hooks/useSpace";

interface CreateSpaceDialogProps {
  onSpaceCreated?: () => void;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-3 text-xs outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60";

export function CreateSpaceDialog({
  onSpaceCreated,
  trigger,
  open: controlledOpen,
  onOpenChange,
}: CreateSpaceDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createSpace = useCreateSpace();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createSpace.mutate(
      { name: name.trim(), description: description.trim() },
      {
        onSuccess: () => {
          setOpen(false);
          setName("");
          setDescription("");
          onSpaceCreated?.();
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger asChild>
          {trigger ?? (
            <Button variant="ghost" size="icon" className="size-6">
              <Plus className="size-3.5" />
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent
        className="gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-w-sm"
        onOpenAutoFocus={focusFirstField}
      >
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-5 pb-4 pt-5">
            <div className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-muted/50">
                <LayoutGrid className="size-4 text-muted-foreground" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="text-[13px] font-medium leading-tight">
                  New space
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-[11px]">
                  Group related items together.
                </DialogDescription>
              </div>
            </div>

            <div>
              <label
                htmlFor="space-name"
                className="mb-1.5 flex items-baseline justify-between text-[11px] font-medium text-muted-foreground"
              >
                Name
                <span className="font-normal opacity-70">{name.length}/50</span>
              </label>
              <input
                id="space-name"
                autoFocus
                required
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Formula 1"
                className={`${fieldClass} h-9`}
              />
            </div>

            <div>
              <label
                htmlFor="space-description"
                className="mb-1.5 flex items-baseline justify-between text-[11px] font-medium text-muted-foreground"
              >
                Description
                <span className="font-normal opacity-70">Optional</span>
              </label>
              <textarea
                id="space-description"
                rows={2}
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What belongs here?"
                className={`${fieldClass} resize-none py-2 leading-relaxed`}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t px-5 py-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg px-3 text-xs"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={createSpace.isPending || !name.trim()}
              className="h-8 min-w-24 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              {createSpace.isPending ? (
                <LoaderCircle className="size-3.5 animate-spin" />
              ) : (
                "Create space"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
