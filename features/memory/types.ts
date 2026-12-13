import { z } from "zod";

export const createMemorySchema = z
  .object({
    title: z.string().trim().min(1).max(100),
    content: z.string().trim().min(1).max(5000),
    category: z.string().trim().min(1).max(50),
    pinned: z.boolean().optional(),
  })
  .strict();
export type CreateMemoryInput = z.infer<typeof createMemorySchema>;

export const updateMemorySchema = z
  .object({
    title: z.string().trim().min(1).max(100).optional(),
    content: z.string().trim().min(1).max(5000).optional(),
    category: z.string().trim().min(1).max(50).optional(),
    pinned: z.boolean().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateMemoryInput = z.infer<typeof updateMemorySchema>;

export const listMemorySchema = z
  .object({
    category: z.string().trim().min(1).max(50).optional(),
    pinned: z.boolean().optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();
export type ListMemoryInput = z.infer<typeof listMemorySchema>;
