import { prisma } from "@/lib/db/client";
import { pageArgs, toPage } from "@/lib/ds/pagination";
import type { CreateNotificationInput, ListNotificationsInput } from "./types";

// Notification has no deletedAt (transient, not user content worth retaining),
// so delete is a hard delete with a narrow id + userId WHERE (Rule 0 compliant).
const DEFAULT_LIMIT = 50;

export async function listNotifications(
  userId: string,
  opts: ListNotificationsInput = {},
) {
  const limit = opts.limit ?? DEFAULT_LIMIT;
  const rows = await prisma.notification.findMany({
    where: { userId, ...(opts.read !== undefined ? { read: opts.read } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    ...pageArgs(limit, opts.cursor),
  });
  return toPage(rows, limit);
}

export function createNotification(
  userId: string,
  input: CreateNotificationInput,
) {
  return prisma.notification.create({ data: { ...input, userId } });
}

export function unreadCount(userId: string) {
  return prisma.notification.count({ where: { userId, read: false } });
}

export async function markRead(userId: string, id: string) {
  const result = await prisma.notification.updateMany({
    where: { id, userId },
    data: { read: true },
  });
  return result.count > 0;
}

export async function markAllRead(userId: string) {
  const result = await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
  return result.count;
}

export async function deleteNotification(userId: string, id: string) {
  const result = await prisma.notification.deleteMany({ where: { id, userId } });
  return result.count > 0;
}
