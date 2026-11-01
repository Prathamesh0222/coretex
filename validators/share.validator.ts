import { z } from "zod";

export const CreateShareSchema = z.object({
  spaceId: z.string().uuid().optional(),
  expiresAt: z.coerce
    .date()
    .refine((date) => date.getTime() > Date.now(), "Must be in the future")
    .optional(),
});
