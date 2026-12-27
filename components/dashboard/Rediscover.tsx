"use client";

import { useMemo, useState } from "react";
import { History, X } from "lucide-react";
import { useRelatedItems } from "@/hooks/useRelatedItems";
import { ITEM_META, getYoutubeId } from "@/lib/item-meta";
import { pickRediscovery, savedAgo } from "@/lib/rediscover";
import type { Item } from "@/types/content-type";

const STORAGE_KEY = "coretex-rediscover-dismissed";

function wasDismissed(today: string): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === today;
  } catch {
    return false;
  }
}

function rememberDismissed(today: string) {
  try {
    localStorage.setItem(STORAGE_KEY, today);
  } catch {}
}

function Panel({
  item,
  items,
  now,
  onOpen,
  onDismiss,
}: {
  item: Item;
  items: Item[];
  now: number;
  onOpen: (item: Item) => void;
  onDismiss: () => void;
}) {
  const { data: matches } = useRelatedItems(item.id);
  const [imageFailed, setImageFailed] = useState(false);

  const related = useMemo(() => {
    const byId = new Map(items.map((entry) => [entry.id, entry]));
    return (matches ?? []).flatMap(({ id }) => byId.get(id) ?? []);
  }, [items, matches]);

  const youtubeId = getYoutubeId(item.url);
  const image =
    item.metadata?.image ??
    (youtubeId
      ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
      : null);
  const Icon = ITEM_META[item.type].icon;
  const description = item.summary || item.text;

  return (
    <section
      aria-label="From your library"
      className="relative flex gap-4 rounded-2xl border bg-card p-3"
    >
      <button
        type="button"
        onClick={() => onOpen(item)}
        tabIndex={-1}
        aria-hidden
        className="hidden aspect-[16/10] w-36 shrink-0 items-center justify-center self-start overflow-hidden rounded-xl bg-muted sm:flex"
      >
        {image && !imageFailed ? (
          <img
            src={image}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="size-full object-cover"
          />
        ) : (
          <Icon className="size-5 text-muted-foreground" />
        )}
      </button>

      <div className="min-w-0 flex-1 py-0.5">
        <p className="flex items-center gap-1.5 pr-8 text-[11px] text-muted-foreground">
          <History className="size-3" />
          You saved this {savedAgo(item.createdAt, now)}
        </p>
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="mt-1 block max-w-full truncate rounded text-left text-[13px] font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {item.title}
        </button>
        {description && (
          <p className="mt-0.5 line-clamp-2 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {related.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
            Goes with
            {related.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onOpen(entry)}
                className="max-w-56 truncate rounded-md border px-2 py-0.5 text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                {entry.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Hide until tomorrow"
        title="Hide until tomorrow"
        className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-3.5" />
      </button>
    </section>
  );
}

export const Rediscover = ({
  items,
  onOpen,
}: {
  items: Item[];
  onOpen: (item: Item) => void;
}) => {
  const [now] = useState(() => Date.now());
  const today = new Date(now).toDateString();
  const [dismissed, setDismissed] = useState(() => wasDismissed(today));
  const item = useMemo(() => pickRediscovery(items, now), [items, now]);

  if (dismissed || !item) return null;

  return (
    <Panel
      key={item.id}
      item={item}
      items={items}
      now={now}
      onOpen={onOpen}
      onDismiss={() => {
        rememberDismissed(today);
        setDismissed(true);
      }}
    />
  );
};
