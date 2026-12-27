"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const CreateContent = ({ onClick }: { onClick: () => void }) => (
  <Button
    size="sm"
    onClick={onClick}
    aria-label="Add"
    className="h-8 gap-1 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
  >
    <Plus className="size-3" />
    <span className="hidden sm:block">Add</span>
  </Button>
);
