import { z } from "zod";

// config is a flat, bounded key/value map — no nested/untrusted structures
// until a real executor defines a schema per trigger type.
const configSchema = z
  .record(
    z.string().min(1).max(100),
    z.union([z.string().max(1000), z.number(), z.boolean()]),
  )
  .refine((c) => Object.keys(c).length <= 50, "too many config keys");

export const createWorkflowSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().max(1000).optional(),
    trigger: z.enum(["manual", "schedule"]).optional(),
    config: configSchema.optional(),
    enabled: z.boolean().optional(),
  })
  .strict();
export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;

export const updateWorkflowSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    trigger: z.enum(["manual", "schedule"]).optional(),
    config: configSchema.optional(),
    enabled: z.boolean().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateWorkflowInput = z.infer<typeof updateWorkflowSchema>;

export const listWorkflowsSchema = z
  .object({ limit: z.number().int().min(1).max(100).optional() })
  .strict();
export type ListWorkflowsInput = z.infer<typeof listWorkflowsSchema>;
