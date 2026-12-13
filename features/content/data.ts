import { prisma } from "@/lib/db/client";
import type {
  CreateContentInput,
  ListContentInput,
  UpdateContentInput,
} from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0).
const DEFAULT_LIMIT = 50;

export function listContent(userId: string, opts: ListContentInput = {}) {
  return prisma.contentItem.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(opts.status ? { status: opts.status } : {}),
      ...(opts.platform ? { platform: opts.platform } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getContent(userId: string, id: string) {
  return prisma.contentItem.findFirst({ where: { id, userId, deletedAt: null } });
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
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getContent(userId, id);
}

export async function softDeleteContent(userId: string, id: string) {
  const result = await prisma.contentItem.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}
