"use client";

import { useState, type ReactNode } from "react";
import { Link2, Pencil } from "lucide-react";
import { LinkCover } from "@/components/LinkCover";
import { LinkPreview } from "@/components/LinkPreview";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  ITEM_META,
  detectItemType,
  getLinkProblem,
  getSpotifyEmbedUrl,
  getYoutubeId,
  isPrivateLink,
  normalizeUrl,
} from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import type { ItemType } from "@/types/content-type";
import { CharCount } from "./CharCount";

const inlineField =
  "field-sizing-content block w-full resize-none rounded-md border border-transparent bg-transparent px-1.5 py-1 outline-none transition-colors placeholder:text-muted-foreground hover:border-input focus:border-primary/60";

export const LinkInput = ({
  value,
  onChange,
  onCommit,
  onUseAsNote,
}: {
  value: string;
  onChange: (value: string) => void;
  onCommit: (value: string, moveFocus: boolean) => void;
  onUseAsNote: (text: string) => void;
}) => {
  const settled = useDebouncedValue(value, 800);
  const problem = getLinkProblem(value) && getLinkProblem(settled);
  const normalized = normalizeUrl(value);
  const Icon = normalized ? ITEM_META[detectItemType(normalized)].icon : Link2;

  return (
    <div>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          autoFocus
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => onChange(event.target.value)}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text").trim();
            if (normalizeUrl(text)) {
              event.preventDefault();
              onCommit(text, true);
            } else if (text.includes("\n")) {
              event.preventDefault();
              onUseAsNote(text);
            }
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            onCommit(value, true);
          }}
          onBlur={(event) => {
            if (event.relatedTarget instanceof HTMLButtonElement) return;
            if (document.activeElement === event.currentTarget) return;
            onCommit(value, false);
          }}
          placeholder="Paste a link"
          aria-label="Link"
          aria-invalid={!!problem}
          className={cn(
            "h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-[13px] outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60",
            problem && "border-destructive/60 focus:border-destructive",
          )}
        />
      </div>

      {problem ? (
        <div
          role="alert"
          className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-destructive"
        >
          {problem}
          {!normalized && !isPrivateLink(value) && (
            <button
              type="button"
              onClick={() => onUseAsNote(value.trim())}
              className="rounded font-medium text-foreground underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Save as a note
            </button>
          )}
        </div>
      ) : (
        !value.trim() && (
          <p className="mt-2 text-[11px] text-muted-foreground">
            The title and summary fill in for you.
          </p>
        )
      )}
    </div>
  );
};

export const LinkLine = ({
  url,
  type,
  onChangeLink,
}: {
  url: string;
  type: ItemType;
  onChangeLink?: () => void;
}) => {
  const Icon = ITEM_META[type].icon;
  return (
    <div className="flex h-6 items-center gap-2 text-xs text-muted-foreground">
      <Icon className="size-3.5 shrink-0" />
      <span className="min-w-0 flex-1 truncate" title={url}>
        {url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
      </span>
      {onChangeLink && (
        <button
          type="button"
          onClick={onChangeLink}
          className="shrink-0 rounded px-1 font-medium outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Change
        </button>
      )}
    </div>
  );
};

export const LinkSkeleton = () => (
  <div role="status" className="overflow-hidden rounded-xl border">
    <span className="sr-only">Reading the link</span>
    <div className="h-32 animate-pulse bg-muted" />
    <div className="space-y-2 p-3.5">
      <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      <div className="h-2.5 w-5/6 animate-pulse rounded bg-muted" />
    </div>
  </div>
);

const Visual = ({
  url,
  type,
  image,
  siteName,
}: {
  url: string;
  type: ItemType;
  image: string | null;
  siteName: string | null;
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  if (
    (type === "TWITTER" && /\/status\/\d+/.test(url)) ||
    (type === "SPOTIFY" && getSpotifyEmbedUrl(url))
  ) {
    return (
      <div className="p-2 pb-0">
        <LinkPreview url={url} type={type} />
      </div>
    );
  }

  const youtubeId = type === "YOUTUBE" ? getYoutubeId(url) : null;
  const src =
    image ??
    (youtubeId
      ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
      : null);

  if (src && !imageFailed) {
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className="h-52 w-full bg-muted object-cover"
      />
    );
  }
  return (
    <LinkCover type={type} url={url} siteName={siteName} className="h-28" />
  );
};

export const LinkCard = ({
  url,
  type,
  image,
  siteName,
  title,
  onTitleChange,
  summary,
  onSummaryChange,
}: {
  url: string;
  type: ItemType;
  image: string | null;
  siteName: string | null;
  title: string;
  onTitleChange: (value: string) => void;
  summary: string;
  onSummaryChange: (value: string) => void;
}) => (
  <div className="overflow-hidden rounded-xl border bg-background">
    <Visual
      key={`${url} ${image}`}
      url={url}
      type={type}
      image={image}
      siteName={siteName}
    />
    <div className="p-2">
      <div className="relative">
        <textarea
          rows={1}
          value={title}
          onChange={(event) =>
            onTitleChange(event.target.value.replace(/\s*\n\s*/g, " "))
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          maxLength={200}
          placeholder="Add a title"
          aria-label="Title"
          className={cn(inlineField, "pr-7 text-[13px] font-medium")}
        />
        <Pencil className="pointer-events-none absolute right-2 top-2 size-3 text-muted-foreground" />
      </div>
      <CharCount length={title.length} max={200} />
      <textarea
        rows={2}
        value={summary}
        onChange={(event) => onSummaryChange(event.target.value)}
        maxLength={255}
        placeholder="Add a summary"
        aria-label="Summary"
        className={cn(
          inlineField,
          "text-xs leading-relaxed text-muted-foreground focus:text-foreground",
        )}
      />
      <CharCount length={summary.length} max={255} />
    </div>
  </div>
);

export const Notice = ({
  children,
  action,
  onAction,
}: {
  children: ReactNode;
  action: string;
  onAction: () => void;
}) => (
  <div
    role="status"
    className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-xs"
  >
    <span className="min-w-0">{children}</span>
    <button
      type="button"
      onClick={onAction}
      className="shrink-0 rounded font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
    >
      {action}
    </button>
  </div>
);
