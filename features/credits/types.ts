import { z } from "zod";

// Credits used by an action (e.g. an AI generation). Positive integers only.
export const recordUsageSchema = z
  .object({ amount: z.number().int().min(1).max(100000) })
  .strict();
export type RecordUsageInput = z.infer<typeof recordUsageSchema>;
