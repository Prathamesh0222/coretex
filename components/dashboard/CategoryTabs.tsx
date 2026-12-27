"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES, CategoryKey, isCategoryKey } from "@/lib/item-meta";
import { cn } from "@/lib/utils";

export const CategoryTabs = ({
  category,
  onChange,
  counts,
}: {
  category: CategoryKey;
  onChange: (key: CategoryKey) => void;
  counts: Record<CategoryKey, number>;
}) => (
  <Tabs
    value={category}
    onValueChange={(value) => {
      if (isCategoryKey(value)) onChange(value);
    }}
    className="w-auto gap-0"
  >
    <TabsList
      aria-label="Filter by type"
      className="h-7 w-auto justify-start gap-0.5 rounded-full border border-border/70 bg-card/60 p-0.5 text-muted-foreground shadow-none"
    >
      {CATEGORIES.map(({ key, label }) => {
        const count = counts[key];
        const active = key === category;
        return (
          <TabsTrigger
            key={key}
            value={key}
            className={cn(
              "h-6 flex-none gap-1.5 rounded-full border-transparent px-2.5 text-xs font-medium shadow-none",
              "text-muted-foreground hover:text-foreground",
              "data-[state=active]:bg-primary/10 data-[state=active]:text-primary",
              "data-[state=active]:shadow-none dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-primary/10 dark:data-[state=active]:text-primary",
            )}
          >
            {label}
            {count > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[10px] tabular-nums leading-4",
                  active
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {count}
              </span>
            )}
          </TabsTrigger>
        );
      })}
    </TabsList>
  </Tabs>
);
