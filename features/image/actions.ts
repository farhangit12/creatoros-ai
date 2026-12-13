"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { consumeCredits, refundCredits } from "@/features/credits";
import { userOwnsProject } from "@/features/projects";
import { CREDIT_COST, getAiProvider, isHttpsUrl } from "@/lib/ai/provider";
import * as data from "./data";
import { createImageSchema, listImagesSchema } from "./types";

// Generates through the AI provider (currently the MOCK fake — placeholder
// image, no real model) and meters credits server-side. Credits are spent
// before the call and refunded if generation fails.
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

  if (!(await consumeCredits(userId, CREDIT_COST.image))) {
    return fail("Insufficient credits");
  }

  let imageId: string | undefined;
  try {
    const image = await data.createImage(userId, parsed.data);
    imageId = image.id;
    const { url } = await getAiProvider().generateImage({
      prompt: parsed.data.prompt,
      style: parsed.data.style,
    });
    if (!isHttpsUrl(url)) throw new Error("bad provider url");
    const done = await data.finishImage(userId, image.id, "ready", { url });
    if (!done) throw new Error("image vanished");
    return ok(done);
  } catch {
    await refundCredits(userId, CREDIT_COST.image);
    if (imageId) await data.finishImage(userId, imageId, "failed");
    return fail("Generation failed");
  }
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
