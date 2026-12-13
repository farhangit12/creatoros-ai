import { z } from "zod";

export const startRunSchema = z
  .object({
    goal: z.string().trim().min(1).max(1000),
    // Same key => same run (stops a double-click creating/charging twice).
    idempotencyKey: z.string().min(8).max(100).optional(),
  })
  .strict();
export type StartRunInput = z.infer<typeof startRunSchema>;

export const approveSchema = z.object({ approve: z.boolean() }).strict();

export const listRunsSchema = z
  .object({
    limit: z.number().int().min(1).max(50).optional(),
    cursor: z.string().min(1).max(100).optional(),
  })
  .strict();
export type ListRunsInput = z.infer<typeof listRunsSchema>;
