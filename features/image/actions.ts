"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { userOwnsProject } from "@/features/projects";
import * as data from "./data";
import { createImageSchema, listImagesSchema } from "./types";

// Records the request only (status stays "pending"). Real generation is gated
// behind an AI provider key — see the provider layer.
export async function createImageAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createImage>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createImageSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (parsed.data.projectId && !(await userOwnsProject(userId, parsed.data.projectId))) {
    return fail("Invalid project");
  }

  return ok(await data.createImage(userId, parsed.data));
}

export async function listImagesAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listImages>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listImagesSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listImages(userId, parsed.data));
}

export async function getImageAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getImage>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const image = await data.getImage(userId, id);
  if (!image) return fail("Not found");
  return ok(image);
}

export async function deleteImageAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteImage(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
