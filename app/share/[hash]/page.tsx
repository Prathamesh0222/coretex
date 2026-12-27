"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useTheme } from "next-themes";
import { LinkIcon, Moon, SearchX, Sun } from "lucide-react";
import { CoretexLogo } from "@/components/CortexLogo";
import { CategoryTabs } from "@/components/dashboard/CategoryTabs";
import { ItemDetail } from "@/components/dashboard/ItemDetail";
import { ItemGrid, ItemGridSkeleton } from "@/components/dashboard/ItemGrid";
import { useMounted } from "@/hooks/useMounted";
import { CATEGORIES, CategoryKey } from "@/lib/item-meta";
import type { Item, ItemType } from "@/types/content-type";

type SharedItem = {
  id: string;
  type: string;
  title: string;
  url: string | null;
  text: string | null;
  summary: string | null;
  image?: string | null;
  tags: string[];
  createdAt: string;
};

type SharedBrain = {
  owner: { name: string; image: string | null };
  space: { name: string; description: string | null } | null;
  items: SharedItem[];
};

const toItem = (shared: SharedItem): Item => ({
  id: shared.id,
  type: shared.type as ItemType,
  title: shared.title,
  url: shared.url,
  content: null,
  text: shared.text,
  summary: shared.summary,
  metadata: shared.image ? { image: shared.image } : null,
  createdAt: shared.createdAt,
  groupId: null,
  group: null,
  tags: shared.tags.map((name) => ({
    itemId: shared.id,
    tagId: name,
    tag: { id: name, name },
  })),
  spaces: [],
});

const ThemeButton = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = (resolvedTheme ?? theme) === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {mounted && isDark ? (
        <Sun className="size-3.5" />
      ) : (
        <Moon className="size-3.5" />
      )}
    </button>
  );
};

export default function ShareBrain() {
  const { hash } = useParams<{ hash: string }>();
  const [category, setCategory] = useState<CategoryKey>("all");
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["shared", hash],
    queryFn: async () => {
      const response = await axios.get<SharedBrain>(`/api/public/${hash}`);
      return response.data;
    },
    enabled: !!hash,
    retry: false,
  });

  const items = useMemo(() => (data?.items ?? []).map(toItem), [data]);

  const counts = useMemo(() => {
    const result = {} as Record<CategoryKey, number>;
    for (const { key, match } of CATEGORIES) {
      result[key] = items.filter((item) => match(item.type)).length;
    }
    return result;
  }, [items]);

  const visible = useMemo(() => {
    const current = CATEGORIES.find((c) => c.key === category);
    return current ? items.filter((item) => current.match(item.type)) : items;
  }, [items, category]);

  const viewing = items.find((item) => item.id === viewingId) ?? null;
  const ownerName = data?.owner.name ?? "";

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="Coretex home">
            <CoretexLogo
              size={30}
              className="gap-2.5 [&>svg]:shadow-none [&>svg]:group-hover:scale-100 [&>svg]:group-hover:shadow-none"
            />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeButton />
            <Link
              href="/signup"
              className="flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Create your own
            </Link>
          </div>
        </div>
      </header>

      {isError ? (
        <div className="mx-auto flex max-w-sm flex-col items-center gap-2 px-4 py-32 text-center">
          <div className="flex size-9 items-center justify-center rounded-full border bg-card">
            <SearchX className="size-4 text-muted-foreground" />
          </div>
          <p className="text-xs font-medium">This link isn&rsquo;t available</p>
          <p className="text-[11px] text-muted-foreground">
            It may have been turned off by its owner, or it has expired.
          </p>
          <Link
            href="/"
            className="mt-1 flex h-7 items-center rounded-lg border px-3 text-xs transition-colors hover:bg-muted"
          >
            Go to Coretex
          </Link>
        </div>
      ) : (
        <>
          <section className="mx-auto flex max-w-7xl items-center gap-3 px-4 pb-5 pt-6 sm:px-6">
            {isLoading ? (
              <div className="size-10 animate-pulse rounded-full bg-muted" />
            ) : data?.owner.image ? (
              <img
                src={data.owner.image}
                alt=""
                className="size-10 rounded-full border object-cover"
              />
            ) : (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-muted text-sm font-medium">
                {ownerName.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              {data ? (
                <>
                  <h1 className="truncate text-base font-medium leading-tight">
                    {data.space ? data.space.name : `${ownerName}'s brain`}
                  </h1>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {data.space?.description ??
                      (data.space
                        ? `A space shared by ${ownerName}`
                        : "Links, notes and ideas shared with you")}
                    {" · "}
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </p>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="h-3.5 w-40 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-56 animate-pulse rounded bg-muted" />
                </div>
              )}
            </div>
          </section>

          <main className="mx-auto max-w-7xl space-y-4 px-4 pb-10 pt-4 sm:px-6">
            <div className="flex items-center overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] [scrollbar-width:none] sm:[mask-image:none] [&::-webkit-scrollbar]:hidden">
              <CategoryTabs
                category={category}
                onChange={setCategory}
                counts={counts}
              />
            </div>

            {isLoading ? (
              <ItemGridSkeleton />
            ) : visible.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-24 text-center">
                <div className="flex size-9 items-center justify-center rounded-full border bg-card">
                  <LinkIcon className="size-4 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium">Nothing here yet</p>
                <p className="max-w-xs text-[11px] text-muted-foreground">
                  {ownerName} hasn&rsquo;t shared any{" "}
                  {category === "all" ? "items" : "items of this type"} yet.
                </p>
              </div>
            ) : (
              <ItemGrid
                items={visible}
                readOnly
                onOpen={(item) => {
                  setViewingId(item.id);
                  setViewOpen(true);
                }}
              />
            )}
          </main>

          <footer className="border-t py-5 text-center text-[11px] text-muted-foreground">
            Made with{" "}
            <Link
              href="/"
              className="font-medium text-foreground hover:underline"
            >
              Coretex
            </Link>
          </footer>
        </>
      )}

      <ItemDetail
        item={viewing}
        open={viewOpen}
        onOpenChange={setViewOpen}
        readOnly
      />
    </div>
  );
}
