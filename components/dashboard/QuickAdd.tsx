"use client";

import { useState } from "react";
import { CornerDownLeft, LoaderCircle, Link2 } from "lucide-react";
import { toast } from "sonner";
import { apiErrorMessage, useCreateItem } from "@/hooks/useContent";
import { enrichLink } from "@/lib/enrich-link";
import { detectItemType, getHostname, normalizeUrl } from "@/lib/item-meta";
import type { Item } from "@/types/content-type";

export const QuickAdd = ({
  spaceId,
  onCreated,
}: {
  spaceId?: string | null;
  onCreated?: (item: Item, needsTitle: boolean) => void;
}) => {
  const createItem = useCreateItem();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!value.trim()) return;
    const url = normalizeUrl(value);
    if (!url) {
      toast.error("That doesn't look like a link");
      return;
    }

    const type = detectItemType(url);
    setBusy(true);
    try {
      const { data, error } = await enrichLink(url, type);
      if (error)
        toast.message(`${error.replace(/\.$/, "")}. Saving the link as is.`);

      const title = data.title ?? getHostname(url) ?? url;
      const hasMetadata = !!(data.image || data.siteName);

      const created = await createItem.mutateAsync({
        type,
        url,
        title: title.slice(0, 200),
        tags: data.tags.map((t) => t.slice(0, 30)).slice(0, 10),
        ...(spaceId ? { spaceIds: [spaceId] } : {}),
        ...(data.summary ? { summary: data.summary.slice(0, 255) } : {}),
        ...(hasMetadata
          ? {
              metadata: {
                ...(data.image ? { image: data.image } : {}),
                ...(data.siteName ? { siteName: data.siteName } : {}),
              },
            }
          : {}),
      });
      setValue("");
      toast.success("Saved to your brain");
      onCreated?.(created, data.needsTitle);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to save link"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="flex h-9 items-center gap-2 rounded-lg border bg-card px-3 transition-colors focus-within:border-primary/60"
    >
      <Link2 className="size-3.5 shrink-0 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={busy}
        placeholder={
          spaceId
            ? "Paste a link to add it to this space"
            : "Paste a link to save it"
        }
        title="We read each page's title and image. YouTube, Twitter and Spotify also get AI tags."
        aria-label="Paste a link to save"
        className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
      />
      {busy ? (
        <LoaderCircle className="size-3.5 animate-spin text-muted-foreground" />
      ) : (
        value.trim() && (
          <button
            type="submit"
            aria-label="Save link"
            className="flex h-6 items-center gap-1 rounded-md bg-primary px-2 text-[11px] font-medium text-primary-foreground"
          >
            Save
            <CornerDownLeft className="size-3" />
          </button>
        )
      )}
    </form>
  );
};
