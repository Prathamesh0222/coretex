import { z } from "zod";

export const CreateSpaceSchema = z.object({
  name: z.string().trim().min(1).max(50),
  description: z.string().trim().max(200).optional(),
});

export const UpdateSpaceSchema = CreateSpaceSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update"
);

export const SpaceItemsSchema = z.object({
  itemIds: z.array(z.string().uuid()).min(1).max(100),
});
