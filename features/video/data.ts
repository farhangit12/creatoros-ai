import { prisma } from "@/lib/db/client";
import { pageArgs, toPage } from "@/lib/ds/pagination";
import type { CreateVideoInput, ListVideosInput } from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0).
const DEFAULT_LIMIT = 50;

export async function listVideos(userId: string, opts: ListVideosInput = {}) {
  const limit = opts.limit ?? DEFAULT_LIMIT;
  const rows = await prisma.videoAsset.findMany({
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

export function getVideo(userId: string, id: string) {
  return prisma.videoAsset.findFirst({ where: { id, userId, deletedAt: null } });
}

export function createVideo(userId: string, input: CreateVideoInput) {
  return prisma.videoAsset.create({ data: { ...input, userId } });
}

export async function softDeleteVideo(userId: string, id: string) {
  const result = await prisma.videoAsset.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}

// Server-side only (never a client action): records the generation outcome.
export async function finishVideo(
  userId: string,
  id: string,
  status: "ready" | "failed",
  result: { url?: string, durationSec?: number } = {},
) {
  const done = await prisma.videoAsset.updateMany({
    where: { id, userId, deletedAt: null },
    data: { status, ...result },
  });
  if (done.count === 0) return null;
  return getVideo(userId, id);
}
