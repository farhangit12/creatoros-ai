import { z } from "zod";

export const platformSchema = z.enum([
  "youtube",
  "tiktok",
  "instagram",
  "x",
  "linkedin",
]);
export type Platform = z.infer<typeof platformSchema>;

export const contentStatusSchema = z.enum([
  "idea",
  "draft",
  "scheduled",
  "published",
]);
export type ContentStatus = z.infer<typeof contentStatusSchema>;

export const createContentSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(2000).optional(),
    platform: platformSchema,
    status: contentStatusSchema.optional(),
    scheduledFor: z.coerce.date().optional(),
  })
  .strict();
export type CreateContentInput = z.infer<typeof createContentSchema>;

export const updateContentSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    platform: platformSchema.optional(),
    status: contentStatusSchema.optional(),
    scheduledFor: z.coerce.date().nullable().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateContentInput = z.infer<typeof updateContentSchema>;

export const listContentSchema = z
  .object({
    status: contentStatusSchema.optional(),
    platform: platformSchema.optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();
export type ListContentInput = z.infer<typeof listContentSchema>;
