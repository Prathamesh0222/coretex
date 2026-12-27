"use client";

import { useState } from "react";
import { TwitterEmbed } from "@/components/TwitterEmbed";
import { getSpotifyEmbedUrl, getYoutubeId } from "@/lib/item-meta";
import type { ItemType } from "@/types/content-type";

const PageImage = ({ src }: { src: string }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-video w-full bg-muted object-cover"
    />
  );
};

export const LinkPreview = ({
  url,
  type,
  image,
  large = false,
}: {
  url: string;
  type: ItemType;
  image?: string | null;
  large?: boolean;
}) => {
  if (type === "YOUTUBE") {
    const id = getYoutubeId(url);
    if (!id) return null;
    return (
      <div
        className={
          large
            ? "aspect-video w-full overflow-hidden bg-muted"
            : "mx-auto aspect-video max-h-52 overflow-hidden rounded-lg border bg-muted"
        }
      >
        <iframe
          src={`https://www.youtube.com/embed/${id}`}
          title="YouTube preview"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full border-0"
        />
      </div>
    );
  }

  if (type === "SPOTIFY") {
    const src = getSpotifyEmbedUrl(url);
    if (!src) return null;
    return (
      <iframe
        src={src}
        title="Spotify preview"
        height="152"
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        className={large ? "w-full border-0" : "w-full rounded-xl border-0"}
      />
    );
  }

  if (type === "TWITTER") {
    if (!/\/status\/\d+/.test(url)) return null;
    return (
      <div
        className={
          large
            ? "px-4 pt-3"
            : "max-h-72 overflow-y-auto rounded-lg border bg-muted/30 px-1"
        }
      >
        <TwitterEmbed link={url} flat />
      </div>
    );
  }

  return image ? <PageImage key={image} src={image} /> : null;
};
