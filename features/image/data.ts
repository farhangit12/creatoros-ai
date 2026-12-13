import { prisma } from "@/lib/db/client";
import { pageArgs, toPage } from "@/lib/ds/pagination";
import type { CreateImageInput, ListImagesInput } from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0).
const DEFAULT_LIMIT = 50;

export async function listImages(userId: string, opts: ListImagesInput = {}) {
  const limit = opts.limit ?? DEFAULT_LIMIT;
  const rows = await prisma.imageAsset.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(opts.projectId ? { projectId: opts.projectId } : {}),
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    ...pageArgs(limit, opts.cursor),
  });
  return toPage(rows, limit);
}

export function getImage(userId: string, id: string) {
  return prisma.imageAsset.findFirst({ where: { id, userId, deletedAt: null } });
}

export function createImage(userId: string, input: CreateImageInput) {
  return prisma.imageAsset.create({ data: { ...input, userId } });
}

export async function softDeleteImage(userId: string, id: string) {
  const result = await prisma.imageAsset.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}

// Server-side only (never a client action): records the generation outcome.
export async function finishImage(
  userId: string,
  id: string,
  status: "ready" | "failed",
  result: { url?: string } = {},
) {
  const done = await prisma.imageAsset.updateMany({
    where: { id, userId, deletedAt: null },
    data: { status, ...result },
  });
  if (done.count === 0) return null;
  return getImage(userId, id);
}
