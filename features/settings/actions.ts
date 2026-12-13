"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import { updateProfileSchema } from "./types";

export async function getProfileAction(): Promise<
  ActionResult<Awaited<ReturnType<typeof data.getProfile>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  return ok(await data.getProfile(userId));
}

export async function updateProfileAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.updateProfile>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.updateProfile(userId, parsed.data));
}
