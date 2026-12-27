"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Pencil, Play } from "lucide-react";
import { AddToSpaceDropdown } from "@/components/AddToSpaceDropdown";
import { LinkCover } from "@/components/LinkCover";
import { TweetCardPreview } from "@/components/TwitterEmbed";
import { assertNever } from "@/lib/assert-never";
import {
  ITEM_META,
  formatDate,
  getHostname,
  getSpotifyEmbedUrl,
  getTweetHandle,
  getYoutubeId,
} from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import { FOLDER_FILL, FOLDER_SHELL, FOLDER_SPRING } from "./folder-geometry";
import type { Item } from "@/types/content-type";

const SLOT = "relative aspect-[16/10] w-full overflow-hidden bg-muted dark:bg-neutral-800";

function TextSlot({
  eyebrow,
  text,
  tweet = false,
}: {
  eyebrow?: string | null;
  text: string | null | undefined;
  tweet?: boolean;
}) {
  const short = !!text && text.trim().length < 90;

  return (
    <div className={`${SLOT} flex flex-col p-3.5`}>
      {eyebrow && (
        <p className="mb-1.5 truncate text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:text-white/45">
          {eyebrow}
        </p>
      )}
      {text ? (
        <p
          className={cn(
            "whitespace-pre-line text-foreground dark:text-white/90",
            short
              ? "mt-auto line-clamp-4 text-[15px] font-medium leading-snug"
              : tweet
                ? "line-clamp-5 text-xs leading-relaxed"
                : "line-clamp-6 text-xs leading-relaxed text-foreground/75 dark:text-white/65",
          )}
        >
          {text}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground dark:text-white/55">Empty note</p>
      )}
    </div>
  );
}

function LinkFallback({ item }: { item: Item }) {
  if (!item.summary) {
    return (
      <LinkCover
        type={item.type}
        url={item.url}
        siteName={item.metadata?.siteName}
        className={SLOT}
      />
    );
  }
  return (
    <TextSlot
      eyebrow={item.metadata?.siteName ?? getHostname(item.url)}
      text={item.summary}
    />
  );
}

function LinkPreview({ item, fallback }: { item: Item; fallback: ReactNode }) {
  const image = item.metadata?.image;
  if (image) return <ImageSlot src={image} fallback={fallback} />;
  return <>{fallback}</>;
}

function Preview({ item }: { item: Item }) {
  switch (item.type) {
    case "YOUTUBE": {
      const id = getYoutubeId(item.url);
      if (!id) {
        return (
          <LinkPreview
            item={item}
            fallback={<LinkFallback item={item} />}
          />
        );
      }
      return (
        <div className={SLOT}>
          <img
            src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/25">
            <span className="flex size-9 items-center justify-center rounded-full bg-white text-black opacity-0 transition-opacity group-hover:opacity-100">
              <Play className="size-3.5 translate-x-px fill-current" />
            </span>
          </span>
        </div>
      );
    }

    case "SPOTIFY": {
      const src = getSpotifyEmbedUrl(item.url);
      if (!src) {
        return (
          <LinkPreview
            item={item}
            fallback={<LinkFallback item={item} />}
          />
        );
      }
      return (
        <div
          className={`${SLOT} z-10`}
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <iframe
            src={src}
            title={item.title}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="absolute inset-0 size-full border-0"
          />
        </div>
      );
    }

    case "TWITTER": {
      const handle = getTweetHandle(item.url);
      const text = item.summary || item.title;
      const textSlot = (
        <TextSlot eyebrow={handle ? `@${handle}` : null} text={text} tweet />
      );
      if (!item.url) return textSlot;
      return (
        <div className={SLOT}>
          <TweetCardPreview link={item.url} fallback={textSlot} />
        </div>
      );
    }

    case "NOTE":
      return <TextSlot text={item.text} />;

    case "ARTICLE":
    case "GITHUB":
    case "OTHER":
      return <LinkPreview item={item} fallback={<LinkFallback item={item} />} />;

    default:
      return assertNever(item.type);
  }
}

function ImageSlot({ src, fallback }: { src: string; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;

  return (
    <div className={SLOT}>
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="size-full object-cover"
      />
    </div>
  );
}

function itemSubtitle(item: Item): string {
  const meta = ITEM_META[item.type];
  const host = getHostname(item.url);
  const date = formatDate(item.createdAt).toUpperCase();
  const tags = item.tags.slice(0, 2).map(({ tag }) => tag.name.toUpperCase());
  const lead = tags.length
    ? tags.join(", ")
    : host
      ? `${meta.label.toUpperCase()}, ${host.toUpperCase()}`
      : meta.label.toUpperCase();
  return `${lead} · ${date}`;
}

export const ItemCard = ({
  item,
  onOpen,
  onEdit,
  readOnly = false,
}: {
  item: Item;
  onOpen: (item: Item) => void;
  onEdit?: (item: Item) => void;
  readOnly?: boolean;
}) => {
  const title = item.title.trim().toUpperCase() || "UNTITLED";
  const subtitle = itemSubtitle(item);

  const iconButton =
    "flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-white/40";

  return (
    <motion.div layout className="relative h-full" transition={FOLDER_SPRING}>
      <motion.article
        onClick={() => onOpen(item)}
        whileHover={{ y: -3, transition: FOLDER_SPRING }}
        className={cn(
          "group flex h-full cursor-pointer flex-col",
          FOLDER_SHELL,
        )}
        style={{ backgroundColor: FOLDER_FILL }}
      >
        <Preview item={item} />

        <div className="flex flex-1 flex-col px-[9%] pb-[8%] pt-3 font-mono text-foreground dark:text-white">
          <p className="line-clamp-1 text-[9px] leading-snug tracking-wider text-muted-foreground dark:text-white/45">
            {subtitle}
          </p>

          <div className="mt-auto flex items-end justify-between gap-3 pt-3">
            <h3 className="line-clamp-2 min-w-0 flex-1 text-[15px] font-semibold leading-tight tracking-wide">
              {title}
            </h3>
            <span
              className="relative z-10 -mr-1 flex shrink-0 items-center pb-0.5"
              onClick={(event) => event.stopPropagation()}
            >
              {!readOnly && onEdit && (
                <button
                  type="button"
                  aria-label="Edit"
                  title="Edit"
                  onClick={() => onEdit(item)}
                  className={iconButton}
                >
                  <Pencil className="size-3" />
                </button>
              )}
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open original"
                  title="Open original"
                  className={iconButton}
                >
                  <ArrowUpRight className="size-3.5" />
                </a>
              )}
              {!readOnly && (
                <AddToSpaceDropdown item={item} triggerClassName={iconButton} />
              )}
            </span>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
};
