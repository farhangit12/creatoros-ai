import { prisma } from "@/lib/db/client";
import type {
  CreateThumbnailInput,
  ListThumbnailsInput,
  UpdateThumbnailInput,
} from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0). projectId
// ownership is checked in the action.
const DEFAULT_LIMIT = 50;

export function listThumbnails(userId: string, opts: ListThumbnailsInput = {}) {
  return prisma.thumbnail.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(opts.projectId ? { projectId: opts.projectId } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getThumbnail(userId: string, id: string) {
  return prisma.thumbnail.findFirst({ where: { id, userId, deletedAt: null } });
}

export function createThumbnail(userId: string, input: CreateThumbnailInput) {
  return prisma.thumbnail.create({ data: { ...input, userId } });
}

export async function updateThumbnail(
  userId: string,
  id: string,
  input: UpdateThumbnailInput,
) {
  const result = await prisma.thumbnail.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getThumbnail(userId, id);
}

export async function softDeleteThumbnail(userId: string, id: string) {
  const result = await prisma.thumbnail.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}
