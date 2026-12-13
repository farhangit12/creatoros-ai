import { z } from "zod";

// url/status are server-owned (set by the generation flow), never client input.
export const createImageSchema = z
  .object({
    prompt: z.string().trim().min(1).max(2000),
    style: z.string().trim().min(1).max(100).optional(),
    projectId: z.string().min(1).max(100).optional(),
  })
  .strict();
export type CreateImageInput = z.infer<typeof createImageSchema>;

export const listImagesSchema = z
  .object({
    projectId: z.string().min(1).max(100).optional(),
    limit: z.number().int().min(1).max(100).optional(),
    cursor: z.string().min(1).max(100).optional(),
  })
  .strict();
export type ListImagesInput = z.infer<typeof listImagesSchema>;
