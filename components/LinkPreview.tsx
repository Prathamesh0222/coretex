"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { TwitterEmbed } from "@/components/TwitterEmbed";
import { getHostname, getSpotifyEmbedUrl, getYoutubeId } from "@/lib/item-meta";
import type { ItemType } from "@/types/content-type";

const PageLink = ({
  url,
  image,
  large,
}: {
  url: string;
  image?: string | null;
  large: boolean;
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const host = getHostname(url);
  const showImage = !!image && !imageFailed;

  if (large) {
    if (!showImage) return null;
    return (
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className="aspect-video w-full bg-muted object-cover"
      />
    );
  }

  if (!host) return null;
  return (
    <div className="overflow-hidden rounded-lg border bg-muted/30">
      {showImage && (
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="aspect-video max-h-44 w-full object-cover"
        />
      )}
      <div className="flex items-center gap-2 px-3 py-2">
        <Globe className="size-3.5 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="truncate text-xs font-medium">{host}</p>
          <p className="truncate text-[11px] text-muted-foreground">{url}</p>
        </div>
      </div>
    </div>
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

  return <PageLink key={url} url={url} image={image} large={large} />;
};
