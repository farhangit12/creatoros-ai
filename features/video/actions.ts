"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { consumeCredits, refundCredits } from "@/features/credits";
import { userOwnsProject } from "@/features/projects";
import { CREDIT_COST, getAiProvider, isHttpsUrl } from "@/lib/ai/provider";
import * as data from "./data";
import { createVideoSchema, listVideosSchema } from "./types";

// Generates through the AI provider (currently the MOCK fake — placeholder
// clip, no real model) and meters credits server-side. Credits are spent
// before the call and refunded if generation fails.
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

  if (!(await consumeCredits(userId, CREDIT_COST.video))) {
    return fail("Insufficient credits");
  }

  let videoId: string | undefined;
  try {
    const video = await data.createVideo(userId, parsed.data);
    videoId = video.id;
    const { url, durationSec } = await getAiProvider().generateVideo({
      prompt: parsed.data.prompt,
    });
    if (!isHttpsUrl(url)) throw new Error("bad provider url");
    const done = await data.finishVideo(userId, video.id, "ready", {
      url,
      durationSec,
    });
    if (!done) throw new Error("video vanished");
    return ok(done);
  } catch {
    await refundCredits(userId, CREDIT_COST.video);
    if (videoId) await data.finishVideo(userId, videoId, "failed");
    return fail("Generation failed");
  }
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
