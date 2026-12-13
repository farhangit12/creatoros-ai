import { z } from "zod";

export const createTemplateSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    category: z.string().trim().min(1).max(50),
    description: z.string().trim().max(500).optional(),
    body: z.string().trim().min(1).max(50000),
  })
  .strict();
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;

export const updateTemplateSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    category: z.string().trim().min(1).max(50).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    body: z.string().trim().min(1).max(50000).optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;

export const listTemplatesSchema = z
  .object({
    category: z.string().trim().min(1).max(50).optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();
export type ListTemplatesInput = z.infer<typeof listTemplatesSchema>;
