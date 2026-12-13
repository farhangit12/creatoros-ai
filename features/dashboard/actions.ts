"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { getDashboardSummary } from "./data";

export async function getDashboardSummaryAction(): Promise<
  ActionResult<Awaited<ReturnType<typeof getDashboardSummary>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  return ok(await getDashboardSummary(userId));
}
