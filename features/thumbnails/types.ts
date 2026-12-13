import { z } from "zod";

const id = z.string().trim().min(1).max(50);

export const createThumbnailSchema = z
  .object({
    prompt: z.string().trim().min(1).max(2000),
    style: z.string().trim().max(50).optional(),
    headline: z.string().trim().max(200).optional(),
    imageUrl: z.string().url().max(2000).optional(),
    projectId: id.optional(),
  })
  .strict();
export type CreateThumbnailInput = z.infer<typeof createThumbnailSchema>;

export const updateThumbnailSchema = z
  .object({
    prompt: z.string().trim().min(1).max(2000).optional(),
    style: z.string().trim().max(50).nullable().optional(),
    headline: z.string().trim().max(200).nullable().optional(),
    imageUrl: z.string().url().max(2000).nullable().optional(),
    projectId: id.nullable().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateThumbnailInput = z.infer<typeof updateThumbnailSchema>;

export const listThumbnailsSchema = z
  .object({
    projectId: id.optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();
export type ListThumbnailsInput = z.infer<typeof listThumbnailsSchema>;
