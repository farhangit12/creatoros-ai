import { prisma } from "@/lib/db/client";
import type {
  CreateMemoryInput,
  ListMemoryInput,
  UpdateMemoryInput,
} from "./types";

// All queries scoped by userId (Rule 6). No delete yet — a soft-delete policy
// (deletedAt column) is a deliberate later decision (Rule 0).
const DEFAULT_LIMIT = 50;

export function listMemory(userId: string, opts: ListMemoryInput = {}) {
  return prisma.memoryItem.findMany({
    where: {
      userId,
      ...(opts.category ? { category: opts.category } : {}),
      ...(opts.pinned !== undefined ? { pinned: opts.pinned } : {}),
    },
    orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getMemory(userId: string, id: string) {
  return prisma.memoryItem.findFirst({ where: { id, userId } });
}

export function createMemory(userId: string, input: CreateMemoryInput) {
  return prisma.memoryItem.create({ data: { ...input, userId } });
}

export async function updateMemory(
  userId: string,
  id: string,
  input: UpdateMemoryInput,
) {
  const result = await prisma.memoryItem.updateMany({
    where: { id, userId },
    data: input,
  });
  if (result.count === 0) return null;
  return getMemory(userId, id);
}
