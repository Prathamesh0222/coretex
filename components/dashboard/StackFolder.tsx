"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ITEM_META } from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import {
  FOLDER_D,
  FOLDER_FILL,
  FOLDER_SHELL,
  FOLDER_SPRING,
  SKY_CLIP,
} from "./folder-geometry";
import type { Item } from "@/types/content-type";

const MESHES = [
  {
    a: "radial-gradient(55% 50% at 22% 28%, #ff9b6a 0%, transparent 70%)",
    b: "radial-gradient(50% 45% at 78% 22%, #ff6b8a 0%, transparent 65%)",
    c: "radial-gradient(60% 55% at 55% 70%, #ffc48a 0%, transparent 70%)",
    base: "#f4c4a8",
  },
  {
    a: "radial-gradient(55% 50% at 25% 30%, #c4b5fd 0%, transparent 70%)",
    b: "radial-gradient(50% 45% at 80% 25%, #93c5fd 0%, transparent 65%)",
    c: "radial-gradient(60% 55% at 50% 75%, #ddd6fe 0%, transparent 70%)",
    base: "#c7b8f0",
  },
  {
    a: "radial-gradient(55% 50% at 20% 30%, #38bdf8 0%, transparent 70%)",
    b: "radial-gradient(50% 45% at 75% 20%, #2563eb 0%, transparent 65%)",
    c: "radial-gradient(60% 55% at 55% 72%, #bae6fd 0%, transparent 70%)",
    base: "#7dd3fc",
  },
] as const;

function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function typeSubtitle(items: Item[]): string {
  const labels: string[] = [];
  for (const item of items) {
    const label = ITEM_META[item.type].label.toUpperCase();
    if (!labels.includes(label)) labels.push(label);
    if (labels.length >= 3) break;
  }
  return labels.join(", ") || "FOLDER";
}

export function StackFolder({
  name,
  items,
  expanded = false,
  className,
}: {
  name: string;
  items: Item[];
  expanded?: boolean;
  className?: string;
}) {
  const mesh = MESHES[hashName(name) % MESHES.length];
  const title = name.trim().toUpperCase() || "FOLDER";
  const subtitle = typeSubtitle(items);
  const countLabel = `${items.length} ${items.length === 1 ? "ITEM" : "ITEMS"}`;
  const uid = useId().replace(/:/g, "");
  const skyId = `sky-${uid}`;

  return (
    <motion.div
      className={cn(FOLDER_SHELL, className)}
      style={{ backgroundColor: FOLDER_FILL }}
      animate={{ y: expanded ? -3 : 0 }}
      transition={FOLDER_SPRING}
    >
      <svg width="0" height="0" aria-hidden className="absolute">
        <defs>
          <clipPath id={skyId} clipPathUnits="objectBoundingBox">
            <path d={SKY_CLIP} />
          </clipPath>
        </defs>
      </svg>

      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundColor: mesh.base,
          clipPath: `url(#${skyId})`,
        }}
        animate={{ scale: expanded ? 1.04 : 1 }}
        transition={FOLDER_SPRING}
      >
        <div className="absolute inset-0" style={{ backgroundImage: mesh.a }} />
        <div className="absolute inset-0" style={{ backgroundImage: mesh.b }} />
        <div className="absolute inset-0" style={{ backgroundImage: mesh.c }} />
        <div className="absolute inset-0 backdrop-blur-[18px]" />
      </motion.div>

      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          d={FOLDER_D}
          fill={FOLDER_FILL}
          stroke={FOLDER_FILL}
          strokeWidth={1.25}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="absolute inset-0 z-[1] flex flex-col px-[9%] pb-[8%] pt-[7%] font-mono text-foreground dark:text-white">
        <p className="line-clamp-2 max-w-[42%] text-[9px] leading-snug tracking-wider text-muted-foreground dark:text-white/45">
          {subtitle}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h3
              key={title}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.14 }}
              title={name}
              className="line-clamp-2 min-w-0 break-words text-xl font-semibold leading-tight tracking-tight"
            >
              {title}
            </motion.h3>
          </AnimatePresence>
          <span className="shrink-0 pb-1 text-[10px] font-medium tracking-wider text-muted-foreground dark:text-white/70">
            {countLabel}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
