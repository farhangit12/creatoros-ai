import { z } from "zod";

export const ingestDocumentSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    text: z.string().trim().min(1).max(100_000),
  })
  .strict();
export type IngestDocumentInput = z.infer<typeof ingestDocumentSchema>;

export const searchSchema = z
  .object({
    query: z.string().trim().min(1).max(1000),
    k: z.number().int().min(1).max(10).optional(),
  })
  .strict();
export type SearchInput = z.infer<typeof searchSchema>;
