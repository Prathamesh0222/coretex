"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CategoryKey, isCategoryKey } from "@/lib/item-meta";

export function useDashboardFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const rawType = params.get("type");
  const category: CategoryKey = isCategoryKey(rawType) ? rawType : "all";
  const spaceId = params.get("space");

  const [query, setQuery] = useState("");

  const update = useCallback(
    (changes: Record<string, string | null>) => {
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  return {
    category,
    spaceId,
    query,
    setCategory: (key: CategoryKey) =>
      update({ type: key === "all" ? null : key }),
    setSpace: (id: string | null) => update({ space: id }),
    setQuery,
    reset: () => {
      setQuery("");
      update({ type: null, space: null });
    },
  };
}
