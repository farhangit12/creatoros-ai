"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { userOwnsProject } from "@/features/projects";
import * as data from "./data";
import {
  createThumbnailSchema,
  listThumbnailsSchema,
  updateThumbnailSchema,
} from "./types";

export async function createThumbnailAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createThumbnail>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createThumbnailSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (parsed.data.projectId && !(await userOwnsProject(userId, parsed.data.projectId))) {
    return fail("Invalid project");
  }

  return ok(await data.createThumbnail(userId, parsed.data));
}

export async function listThumbnailsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listThumbnails>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listThumbnailsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listThumbnails(userId, parsed.data));
}

export async function getThumbnailAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getThumbnail>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const thumbnail = await data.getThumbnail(userId, id);
  if (!thumbnail) return fail("Not found");
  return ok(thumbnail);
}

export async function updateThumbnailAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateThumbnail>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateThumbnailSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (
    typeof parsed.data.projectId === "string" &&
    !(await userOwnsProject(userId, parsed.data.projectId))
  ) {
    return fail("Invalid project");
  }

  const thumbnail = await data.updateThumbnail(userId, id, parsed.data);
  if (!thumbnail) return fail("Not found");
  return ok(thumbnail);
}

export async function deleteThumbnailAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteThumbnail(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
