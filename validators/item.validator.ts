import { ItemType } from "@prisma/client";
import { z } from "zod";

export const CreateItemSchema = z
  .object({
    type: z.nativeEnum(ItemType),
    title: z.string().trim().min(1).max(200),
    tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
    spaceIds: z.array(z.string().uuid()).max(20).default([]),
    url: z
      .string()
      .trim()
      .max(2048)
      .url()
      .refine(
        (value) => /^https?:\/\//i.test(value),
        "URL must start with http(s)://",
      )
      .optional(),
    summary: z.string().trim().max(255).optional(),
    content: z.record(z.any()).optional(),
    text: z.string().max(50_000).optional(),
  })
  .superRefine((item, ctx) => {
    if (item.type === "NOTE") {
      if (!item.content) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: "Required for notes",
        });
      }
      if (item.text === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["text"],
          message: "Required for notes",
        });
      }
    } else if (!item.url) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "Required for links",
      });
    }
  });

export type CreateItemInput = z.infer<typeof CreateItemSchema>;

export const ListItemsSchema = z.object({
  type: z.nativeEnum(ItemType).optional(),
  spaceId: z.string().uuid().optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListItemsInput = z.infer<typeof ListItemsSchema>;

export const AnalyzeSchema = z.object({
  url: z.string().trim().max(2048).url(),
  type: z.enum(["YOUTUBE", "TWITTER", "SPOTIFY"]),
});
