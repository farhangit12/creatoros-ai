"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import { listNotificationsSchema } from "./types";

export async function listNotificationsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listNotifications>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listNotificationsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listNotifications(userId, parsed.data));
}

export async function unreadCountAction(): Promise<ActionResult<number>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  return ok(await data.unreadCount(userId));
}

export async function markNotificationReadAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const marked = await data.markRead(userId, id);
  if (!marked) return fail("Not found");
  return ok({ id });
}

export async function markAllNotificationsReadAction(): Promise<
  ActionResult<{ count: number }>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  return ok({ count: await data.markAllRead(userId) });
}

export async function deleteNotificationAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.deleteNotification(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
