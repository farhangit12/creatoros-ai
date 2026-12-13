import { z } from "zod";

export const projectStatusSchema = z.enum(["active", "paused", "archived"]);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "color must be a #RRGGBB hex value");

// .strict() rejects unknown fields at the boundary (Rule 7).
export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().max(500).optional(),
    color: hexColor.default("#4F7CFF"),
    status: projectStatusSchema.optional(),
  })
  .strict();
export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    color: hexColor.optional(),
    status: projectStatusSchema.optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const listProjectsSchema = z
  .object({
    status: projectStatusSchema.optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();
export type ListProjectsInput = z.infer<typeof listProjectsSchema>;
