import { z } from "zod";

const platformSchema = z.enum(["youtube", "tiktok", "instagram", "x", "linkedin"]);

export const recordMetricSchema = z
  .object({
    metric: z.string().trim().min(1).max(100),
    value: z.number().int().min(0).max(2_000_000_000),
    date: z.coerce.date(),
    platform: platformSchema.optional(),
  })
  .strict();
export type RecordMetricInput = z.infer<typeof recordMetricSchema>;

export const queryMetricsSchema = z
  .object({
    metric: z.string().trim().min(1).max(100).optional(),
    platform: platformSchema.optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    limit: z.number().int().min(1).max(500).optional(),
  })
  .strict();
export type QueryMetricsInput = z.infer<typeof queryMetricsSchema>;

// Totals per metric over a required window (bounded aggregation).
export const summarySchema = z
  .object({
    from: z.coerce.date(),
    to: z.coerce.date(),
    platform: platformSchema.optional(),
  })
  .strict()
  .refine((o) => o.from <= o.to, "from must be before to");
export type SummaryInput = z.infer<typeof summarySchema>;
