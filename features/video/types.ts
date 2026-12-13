import { z } from "zod";

// url/status/durationSec are server-owned (set by the generation flow).
export const createVideoSchema = z
  .object({
    prompt: z.string().trim().min(1).max(2000),
    projectId: z.string().min(1).max(100).optional(),
  })
  .strict();
export type CreateVideoInput = z.infer<typeof createVideoSchema>;

export const listVideosSchema = z
  .object({
    projectId: z.string().min(1).max(100).optional(),
    limit: z.number().int().min(1).max(100).optional(),
    cursor: z.string().min(1).max(100).optional(),
  })
  .strict();
export type ListVideosInput = z.infer<typeof listVideosSchema>;
