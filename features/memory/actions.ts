"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { indexSource, removeSource } from "@/features/rag";
import * as data from "./data";
import { createMemorySchema, listMemorySchema, updateMemorySchema } from "./types";

export async function createMemoryAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createMemory>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createMemorySchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const item = await data.createMemory(userId, parsed.data);
  // Long-term memory: make it retrievable by chat (see features/rag).
  await indexSource(userId, "memory", item.id, item.title, `${item.title}\n${item.content}`);
  return ok(item);
}

export async function listMemoryAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listMemory>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listMemorySchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listMemory(userId, parsed.data));
}

export async function getMemoryAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getMemory>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const item = await data.getMemory(userId, id);
  if (!item) return fail("Not found");
  return ok(item);
}

export async function updateMemoryAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateMemory>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateMemorySchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const item = await data.updateMemory(userId, id, parsed.data);
  if (!item) return fail("Not found");
  await indexSource(userId, "memory", item.id, item.title, `${item.title}\n${item.content}`);
  return ok(item);
}

export async function deleteMemoryAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteMemory(userId, id);
  if (!deleted) return fail("Not found");
  await removeSource(userId, id);
  return ok({ id });
}
