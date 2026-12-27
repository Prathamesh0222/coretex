import { ItemType } from "@prisma/client";
import { z } from "zod";

export const SearchSchema = z.object({
  query: z.string().trim().min(3).max(200),
  types: z.array(z.nativeEnum(ItemType)).min(1).optional(),
  spaceId: z.string().uuid().optional(),
});

export type SearchInput = z.infer<typeof SearchSchema>;
