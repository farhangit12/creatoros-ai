"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { userOwnsProject } from "@/features/projects";
import * as data from "./data";
import { createVideoSchema, listVideosSchema } from "./types";

// Records the request only (status stays "pending"). Real generation is gated
// behind an AI provider key — see the provider layer.
export async function createVideoAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createVideo>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createVideoSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (parsed.data.projectId && !(await userOwnsProject(userId, parsed.data.projectId))) {
    return fail("Invalid project");
  }

  return ok(await data.createVideo(userId, parsed.data));
}

export async function listVideosAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listVideos>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listVideosSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listVideos(userId, parsed.data));
}

export async function getVideoAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getVideo>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const video = await data.getVideo(userId, id);
  if (!video) return fail("Not found");
  return ok(video);
}

export async function deleteVideoAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteVideo(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
