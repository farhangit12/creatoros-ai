import { prisma } from "@/lib/db/client";
import type {
  CreateContentInput,
  ListContentInput,
  UpdateContentInput,
} from "./types";

// All queries scoped by userId (Rule 6). Status transitions happen via update;
// no hard delete yet (soft-delete policy is a later decision — Rule 0).
const DEFAULT_LIMIT = 50;

export function listContent(userId: string, opts: ListContentInput = {}) {
  return prisma.contentItem.findMany({
    where: {
      userId,
      ...(opts.status ? { status: opts.status } : {}),
      ...(opts.platform ? { platform: opts.platform } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getContent(userId: string, id: string) {
  return prisma.contentItem.findFirst({ where: { id, userId } });
}

export function createContent(userId: string, input: CreateContentInput) {
  return prisma.contentItem.create({ data: { ...input, userId } });
}

export async function updateContent(
  userId: string,
  id: string,
  input: UpdateContentInput,
) {
  const result = await prisma.contentItem.updateMany({
    where: { id, userId },
    data: input,
  });
  if (result.count === 0) return null;
  return getContent(userId, id);
}
