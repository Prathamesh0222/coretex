"use client";

import { useId } from "react";
import { MotionConfig, motion } from "motion/react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES, CategoryKey, isCategoryKey } from "@/lib/item-meta";
import { cn } from "@/lib/utils";

const SLIDE = { type: "spring", stiffness: 420, damping: 36 } as const;

export const CategoryTabs = ({
  category,
  onChange,
  counts,
}: {
  category: CategoryKey;
  onChange: (key: CategoryKey) => void;
  counts: Record<CategoryKey, number>;
}) => {
  const pillId = useId();

  return (
    <MotionConfig reducedMotion="user">
      <Tabs
        value={category}
        onValueChange={(value) => {
          if (isCategoryKey(value)) onChange(value);
        }}
        className="w-auto gap-0"
      >
        <TabsList
          aria-label="Filter by type"
          className="h-8 w-auto justify-start gap-1 rounded-none bg-transparent p-0.5 text-muted-foreground"
        >
          {CATEGORIES.map(({ key, label, icon: Icon }) => {
            const count = counts[key];
            const active = key === category;
            return (
              <TabsTrigger
                key={key}
                value={key}
                className={cn(
                  "relative h-7 flex-none gap-1.5 rounded-full border-transparent px-3 text-xs font-medium",
                  "text-muted-foreground hover:bg-foreground/5 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground",
                  "data-[state=active]:bg-transparent data-[state=active]:text-background data-[state=active]:shadow-none",
                  "dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-background",
                )}
              >
                {active && (
                  <motion.span
                    aria-hidden
                    layoutId={pillId}
                    transition={SLIDE}
                    className="absolute inset-0 rounded-full bg-foreground"
                  />
                )}
                <Icon aria-hidden className="relative hidden size-3.5 sm:block" />
                <span className="relative">{label}</span>
                {count > 0 && (
                  <span className="relative text-[11px] font-normal tabular-nums opacity-70">
                    {count}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>
    </MotionConfig>
  );
};
