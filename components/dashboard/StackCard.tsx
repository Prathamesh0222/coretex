"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { StackFolder } from "./StackFolder";
import type { Item } from "@/types/content-type";

const spring = { type: "spring" as const, stiffness: 380, damping: 26 };

export const StackCard = ({
  name,
  items,
  index = 1,
  onOpen,
}: {
  name: string;
  items: Item[];
  index?: number;
  onOpen: () => void;
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      layout
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={onOpen}
      initial={{ opacity: 0, scale: 0.94, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: hovered ? -4 : 0 }}
      transition={spring}
      className={cn("group relative h-full cursor-pointer", hovered && "z-20")}
    >
      <article className="h-full">
        <StackFolder
          name={name}
          items={items}
          index={index}
          expanded={hovered}
          className="h-full"
        />
      </article>
    </motion.div>
  );
};
