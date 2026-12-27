import { z } from "zod";

const itemIds = (min: number) => z.array(z.string().uuid()).min(min).max(50);

export const CreateGroupSchema = z.object({
  name: z.string().trim().min(1).max(60),
  itemIds: itemIds(2),
});

export const UpdateGroupSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    addItemIds: itemIds(1).optional(),
    removeItemIds: itemIds(1).optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one field to update",
  );

export type CreateGroupInput = z.infer<typeof CreateGroupSchema>;
export type UpdateGroupInput = z.infer<typeof UpdateGroupSchema>;
