"use client";

import { useRef, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { MAX_TAGS } from "./tags";

const MAX_SUGGESTIONS = 5;

export const TagInput = ({
  tags,
  draft,
  onDraftChange,
  onAdd,
  onRemove,
  knownTags,
}: {
  tags: string[];
  draft: string;
  onDraftChange: (value: string) => void;
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
  knownTags: string[];
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const isFull = tags.length >= MAX_TAGS;

  const typed = draft.trim().replace(/^#/, "").toLowerCase();
  const used = new Set(tags.map((tag) => tag.toLowerCase()));
  const suggestions = isFull
    ? []
    : knownTags
        .filter((tag) => {
          const name = tag.toLowerCase();
          return !used.has(name) && name.includes(typed);
        })
        .slice(0, MAX_SUGGESTIONS);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      onAdd(draft);
    } else if (event.key === "Backspace" && !draft && tags.length > 0) {
      onRemove(tags[tags.length - 1]);
    }
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex min-h-9 cursor-text flex-wrap items-center gap-1.5 rounded-lg border border-input bg-background px-2 py-1.5 transition-colors focus-within:border-primary/60"
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex max-w-full items-center gap-1 rounded-md bg-primary/10 py-0.5 pl-2 pr-1 text-[11px] text-primary"
          >
            <span className="truncate">{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onRemove(tag)}
              className="rounded opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => onAdd(draft)}
          readOnly={isFull}
          maxLength={31}
          placeholder={isFull ? `${MAX_TAGS} tags is the limit` : "Add a tag"}
          aria-label="Add a tag"
          className="h-5 min-w-28 flex-1 bg-transparent px-1 text-xs outline-none placeholder:text-muted-foreground"
        />
      </div>

      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          Your tags
          {suggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onAdd(tag)}
              className="max-w-40 truncate rounded-md border px-2 py-0.5 outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
