"use server";

import { randomUUID } from "node:crypto";
import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { RateLimiter } from "@/lib/ds/rate-limit";
import * as data from "./data";
import { ingestDocumentSchema, searchSchema } from "./types";
import { indexSource, removeSource, retrieve } from "./service";

// 5 ingests burst, then 1 per 12s per user — embedding is the costly step.
const ingestLimiter = new RateLimiter(5, 5 / 60);

export async function ingestDocumentAction(
  input: unknown,
): Promise<ActionResult<{ sourceId: string; chunks: number }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = ingestDocumentSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (!ingestLimiter.take(userId).allowed) return fail("Rate limited");

  const sourceId = randomUUID();
  const chunks = await indexSource(userId, "document", sourceId, parsed.data.title, parsed.data.text);
  return ok({ sourceId, chunks });
}

export async function searchDocumentsAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof retrieve>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = searchSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await retrieve(userId, parsed.data.query, parsed.data.k));
}

export async function listDocumentsAction(): Promise<
  ActionResult<Awaited<ReturnType<typeof data.listDocuments>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");
  return ok(await data.listDocuments(userId));
}

export async function deleteDocumentAction(
  sourceId: string,
): Promise<ActionResult<{ sourceId: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  if ((await removeSource(userId, sourceId)) === 0) return fail("Not found");
  return ok({ sourceId });
}
