"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";

// Read-only for clients. Spending is server-side only (consumeCredits), so a
// user can never set their own usage (Rule 11).
export async function getCreditUsageAction(): Promise<
  ActionResult<Awaited<ReturnType<typeof data.getCreditUsage>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");
  return ok(await data.getCreditUsage(userId));
}
