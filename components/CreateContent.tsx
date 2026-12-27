"use client";

import { KeyboardEvent, ReactNode, useMemo, useState } from "react";
import {
  CornerDownLeft,
  FileText,
  Link2,
  LoaderCircle,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { LinkPreview } from "@/components/LinkPreview";
import { NotesDoc, NotesEditor } from "@/components/NotesEditor";
import {
  apiErrorMessage,
  useCreateItem,
  useUpdateItem,
} from "@/hooks/useContent";
import { enrichLink } from "@/lib/enrich-link";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSpaces } from "@/hooks/useSpace";
import {
  ITEM_META,
  detectItemType,
  getLinkProblem,
  normalizeUrl,
} from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import type { CreateItemPayload, Item, ItemType } from "@/types/content-type";

type Mode = "link" | "note";

const MAX_TAGS = 10;

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-3 text-xs outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60 disabled:opacity-60";

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) => (
  <div>
    <div className="mb-1.5 flex items-baseline justify-between text-[11px] font-medium text-muted-foreground">
      <span>{label}</span>
      {hint && <span className="font-normal opacity-70">{hint}</span>}
    </div>
    {children}
  </div>
);

const ItemForm = ({
  item,
  defaultSpaceId,
  onClose,
}: {
  item?: Item | null;
  defaultSpaceId?: string | null;
  onClose: () => void;
}) => {
  const isEdit = !!item;
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const { data: spaces } = useSpaces();

  const [mode, setMode] = useState<Mode>(
    item ? (item.type === "NOTE" ? "note" : "link") : "link",
  );
  const [url, setUrl] = useState(item?.url ?? "");
  const [title, setTitle] = useState(item?.title ?? "");
  const [summary, setSummary] = useState(item?.summary ?? "");
  const [tags, setTags] = useState<string[]>(
    item?.tags.map((t) => t.tag.name) ?? [],
  );
  const [tagDraft, setTagDraft] = useState("");
  const [spaceIds, setSpaceIds] = useState<string[]>(
    item?.spaces.map((s) => s.spaceId) ??
      (defaultSpaceId ? [defaultSpaceId] : []),
  );
  const [note, setNote] = useState<NotesDoc>({
    json: item?.type === "NOTE" ? (item.content ?? {}) : {},
    text: item?.type === "NOTE" ? (item.text ?? "") : "",
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [image, setImage] = useState<string | null>(
    item?.metadata?.image ?? null,
  );
  const [siteName, setSiteName] = useState<string | null>(
    item?.metadata?.siteName ?? null,
  );

  const normalized = useMemo(() => normalizeUrl(url), [url]);
  const detected: ItemType | null = isEdit
    ? item.type
    : normalized
      ? detectItemType(normalized)
      : null;
  const canAnalyze = !isEdit && !!normalized && !!detected;
  const DetectedIcon = detected ? ITEM_META[detected].icon : Link2;

  const previewUrl = useDebouncedValue(normalized);

  const debouncedUrl = useDebouncedValue(url);
  const linkProblem =
    isEdit || getLinkProblem(url) === null
      ? null
      : getLinkProblem(debouncedUrl);

  const pending = createItem.isPending || updateItem.isPending;
  const canSave =
    !pending &&
    !analyzing &&
    title.trim().length > 0 &&
    (mode === "link" ? !!normalized : note.text.trim().length > 0);

  const mergeTags = (incoming: string[]) =>
    setTags((current) => {
      const seen = new Set(current.map((t) => t.toLowerCase()));
      const next = [...current];
      for (const raw of incoming) {
        const tag = raw.trim().slice(0, 30);
        if (tag && !seen.has(tag.toLowerCase()) && next.length < MAX_TAGS) {
          seen.add(tag.toLowerCase());
          next.push(tag);
        }
      }
      return next;
    });

  const analyze = async (
    target: string,
    type: ItemType,
    overwrite: boolean,
  ) => {
    setAnalyzing(true);
    const { data, error } = await enrichLink(target, type);
    setAnalyzing(false);

    if (error) {
      toast.error(error);
      return;
    }

    const title = data.needsTitle ? null : data.title;
    const summary = data.summary;
    if (title) setTitle((t) => (overwrite || !t ? title.slice(0, 200) : t));
    if (summary)
      setSummary((s) => (overwrite || !s ? summary.slice(0, 255) : s));
    mergeTags(data.tags);
    setImage(data.image);
    setSiteName(data.siteName);
  };

  const addTag = (raw: string) => {
    const tag = raw.trim().replace(/^#/, "");
    setTagDraft("");
    if (!tag) return;
    if (tags.length >= MAX_TAGS) {
      toast.error(`Up to ${MAX_TAGS} tags`);
      return;
    }
    mergeTags([tag]);
  };

  const onTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      e.stopPropagation();
      addTag(tagDraft);
    } else if (e.key === "Backspace" && !tagDraft && tags.length > 0) {
      setTags((current) => current.slice(0, -1));
    }
  };

  const toggleSpace = (id: string) =>
    setSpaceIds((current) =>
      current.includes(id) ? current.filter((s) => s !== id) : [...current, id],
    );

  const save = async () => {
    if (!canSave) return;

    try {
      if (isEdit) {
        await updateItem.mutateAsync({
          id: item.id,
          title: title.trim(),
          tags,
          spaceIds,
          ...(item.type === "NOTE"
            ? { content: note.json, text: note.text }
            : { summary: summary.trim() || null }),
        });
        toast.success("Changes saved");
      } else {
        const base = { title: title.trim(), tags, spaceIds };
        const payload: CreateItemPayload =
          mode === "note"
            ? { ...base, type: "NOTE", content: note.json, text: note.text }
            : {
                ...base,
                type: detected ?? "ARTICLE",
                url: normalized!,
                ...(summary.trim() ? { summary: summary.trim() } : {}),
                ...(image || siteName
                  ? {
                      metadata: {
                        ...(image ? { image } : {}),
                        ...(siteName ? { siteName } : {}),
                      },
                    }
                  : {}),
              };
        await createItem.mutateAsync(payload);
        toast.success("Saved to your brain");
      }
      onClose();
    } catch (error) {
      toast.error(
        apiErrorMessage(
          error,
          isEdit ? "Failed to save changes" : "Failed to save item",
        ),
      );
    }
  };

  const EditIcon = item ? ITEM_META[item.type].icon : Link2;

  return (
    <div
      className="contents"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          save();
        }
      }}
    >
      <DialogTitle className="sr-only">
        {isEdit ? "Edit item" : "Add to your brain"}
      </DialogTitle>
      <DialogDescription className="sr-only">
        {isEdit ? "Update this item." : "Save a link or write a note."}
      </DialogDescription>

      <div className="flex items-center px-5 pt-4">
        {isEdit ? (
          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="flex size-6 items-center justify-center rounded-md bg-muted">
              <EditIcon className="size-3.5" />
            </span>
            {item.type === "NOTE"
              ? "Edit note"
              : `Edit ${ITEM_META[item.type].label}`}
          </div>
        ) : (
          <div
            role="tablist"
            aria-label="Item kind"
            className="inline-flex rounded-lg bg-muted p-0.5"
          >
            {(
              [
                { key: "link", label: "Link", icon: Link2 },
                { key: "note", label: "Note", icon: FileText },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                role="tab"
                aria-selected={mode === key}
                onClick={() => setMode(key)}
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

      <div className="space-y-4 overflow-y-auto px-5 py-4">
        {mode === "link" ? (
          <Field
            label="Link"
            hint={
              isEdit
                ? "Can't be changed"
                : detected
                  ? `${ITEM_META[detected].label} detected`
                  : undefined
            }
          >
            <div className="relative">
              <DetectedIcon className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                autoFocus={!isEdit}
                readOnly={isEdit}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onPaste={(e) => {
                  if (isEdit) return;
                  const text = e.clipboardData.getData("text");
                  const target = normalizeUrl(text);
                  if (!target) return;
                  e.preventDefault();
                  setUrl(text.trim());
                  analyze(target, detectItemType(target), false);
                }}
                placeholder="Paste a YouTube, Twitter, Spotify or any link"
                aria-label="Link"
                aria-invalid={!!linkProblem}
                className={cn(
                  fieldClass,
                  "h-10 pl-9",
                  canAnalyze && "pr-24",
                  linkProblem &&
                    "border-destructive/60 focus:border-destructive",
                  isEdit && "cursor-default text-muted-foreground",
                )}
              />
              {canAnalyze && (
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={() => analyze(normalized!, detected!, true)}
                  className="absolute right-1.5 top-1/2 flex h-7 -translate-y-1/2 items-center gap-1 rounded-md bg-muted px-2 text-[11px] font-medium transition-colors hover:bg-accent disabled:opacity-60"
                >
                  {analyzing ? (
                    <LoaderCircle className="size-3 animate-spin" />
                  ) : (
                    <Sparkles className="size-3" />
                  )}
                  Auto-fill
                </button>
              )}
            </div>
            {linkProblem && (
              <p role="alert" className="mt-1.5 text-[11px] text-destructive">
                {linkProblem}
              </p>
            )}
            {previewUrl && previewUrl === normalized && detected && (
              <div className="mt-3">
                <LinkPreview url={previewUrl} type={detected} image={image} />
              </div>
            )}
          </Field>
        ) : null}

        <Field label="Title" hint={`${title.length}/200`}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder={analyzing ? "Filling in..." : "Give it a name"}
            aria-label="Title"
            className={cn(fieldClass, "h-9")}
          />
        </Field>

        {mode === "link" ? (
          <Field label="Summary" hint={`${summary.length}/255`}>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              maxLength={255}
              rows={3}
              placeholder={analyzing ? "Filling in..." : "Optional"}
              aria-label="Summary"
              className={cn(fieldClass, "resize-none py-2 leading-relaxed")}
            />
          </Field>
        ) : null}

        <div className={mode === "note" ? "" : "hidden"}>
          <Field label="Note">
            <NotesEditor
              onChange={setNote}
              initialContent={item?.type === "NOTE" ? item.content : null}
              initialText={item?.type === "NOTE" ? item.text : null}
            />
          </Field>
        </div>

        <Field label="Tags" hint={`${tags.length}/${MAX_TAGS}`}>
          <div className="relative">
            <input
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={onTagKeyDown}
              onBlur={() => addTag(tagDraft)}
              placeholder="Add a tag"
              aria-label="Add tag"
              className={cn(fieldClass, "h-9 pr-16")}
            />
            {tagDraft.trim() && (
              <kbd className="pointer-events-none absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded border bg-card px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground">
                Enter
                <CornerDownLeft className="size-2.5" />
              </kbd>
            )}
          </div>
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 rounded-md bg-primary/10 py-0.5 pl-2 pr-1 text-[11px] text-primary"
                >
                  {tag}
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={() => setTags(tags.filter((t) => t !== tag))}
                    className="rounded opacity-70 transition-opacity hover:opacity-100"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </Field>

        {spaces && spaces.length > 0 && (
          <Field label="Spaces">
            <div className="flex flex-wrap gap-1.5">
              {spaces.map((space) => {
                const active = spaceIds.includes(space.id);
                return (
                  <button
                    key={space.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSpace(space.id)}
                    className={cn(
                      "h-6 rounded-md border px-2 text-xs transition-colors",
                      active
                        ? "border-primary bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                    )}
                  >
                    {space.name}
                  </button>
                );
              })}
            </div>
          </Field>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t px-5 py-3">
        <span className="hidden items-center gap-1 text-[11px] text-muted-foreground sm:flex">
          <kbd className="rounded border px-1 py-px font-sans text-[10px]">
            Ctrl
          </kbd>
          <CornerDownLeft className="size-3" />
          to save
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-lg px-3 text-xs"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={!canSave}
            onClick={save}
            className="h-8 min-w-16 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            {pending ? (
              <LoaderCircle className="size-3.5 animate-spin" />
            ) : isEdit ? (
              "Save changes"
            ) : (
              "Save"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export const ItemDialog = ({
  item,
  defaultSpaceId,
  open,
  onOpenChange,
}: {
  item?: Item | null;
  defaultSpaceId?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-w-xl">
      <ItemForm
        key={item?.id ?? "new"}
        item={item}
        defaultSpaceId={defaultSpaceId}
        onClose={() => onOpenChange(false)}
      />
    </DialogContent>
  </Dialog>
);

export const CreateContent = ({
  defaultSpaceId,
}: {
  defaultSpaceId?: string | null;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8 gap-1 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="size-3" />
        <span className="hidden sm:block">Add</span>
      </Button>
      <ItemDialog
        open={open}
        onOpenChange={setOpen}
        defaultSpaceId={defaultSpaceId}
      />
    </>
  );
};
