"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import {
  createContentSchema,
  listContentSchema,
  updateContentSchema,
} from "./types";

export async function createContentAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createContent>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createContentSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.createContent(userId, parsed.data));
}

export async function listContentAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listContent>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listContentSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listContent(userId, parsed.data));
}

export async function getContentAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getContent>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const item = await data.getContent(userId, id);
  if (!item) return fail("Not found");
  return ok(item);
}

export async function updateContentAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateContent>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateContentSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const item = await data.updateContent(userId, id, parsed.data);
  if (!item) return fail("Not found");
  return ok(item);
}

export async function deleteContentAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteContent(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
