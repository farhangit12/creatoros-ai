import { z } from "zod";

const id = z.string().trim().min(1).max(50);

export const createScriptSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    format: z.string().trim().min(1).max(50),
    tone: z.string().trim().max(50).optional(),
    topic: z.string().trim().max(200).optional(),
    outline: z.string().trim().max(5000).optional(),
    body: z.string().trim().max(20000).optional(),
    projectId: id.optional(),
  })
  .strict();
export type CreateScriptInput = z.infer<typeof createScriptSchema>;

export const updateScriptSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    format: z.string().trim().min(1).max(50).optional(),
    tone: z.string().trim().max(50).nullable().optional(),
    topic: z.string().trim().max(200).nullable().optional(),
    outline: z.string().trim().max(5000).nullable().optional(),
    body: z.string().trim().max(20000).nullable().optional(),
    projectId: id.nullable().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateScriptInput = z.infer<typeof updateScriptSchema>;

export const listScriptsSchema = z
  .object({
    projectId: id.optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();
export type ListScriptsInput = z.infer<typeof listScriptsSchema>;
