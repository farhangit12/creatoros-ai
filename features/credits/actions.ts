"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import { recordUsageSchema } from "./types";

export async function getCreditUsageAction(): Promise<
  ActionResult<Awaited<ReturnType<typeof data.getCreditUsage>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");
  return ok(await data.getCreditUsage(userId));
}

export async function recordUsageAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.recordUsage>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = recordUsageSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.recordUsage(userId, parsed.data.amount));
}
