import { prisma } from "@/lib/db/client";
import type {
  CreateThumbnailInput,
  ListThumbnailsInput,
  UpdateThumbnailInput,
} from "./types";

// All queries scoped by userId (Rule 6). projectId ownership is checked in the
// action. No hard delete yet (Rule 0).
const DEFAULT_LIMIT = 50;

export function listThumbnails(userId: string, opts: ListThumbnailsInput = {}) {
  return prisma.thumbnail.findMany({
    where: { userId, ...(opts.projectId ? { projectId: opts.projectId } : {}) },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getThumbnail(userId: string, id: string) {
  return prisma.thumbnail.findFirst({ where: { id, userId } });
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
    where: { id, userId },
    data: input,
  });
  if (result.count === 0) return null;
  return getThumbnail(userId, id);
}
