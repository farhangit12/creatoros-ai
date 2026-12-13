import { prisma } from "@/lib/db/client";
import type {
  CreateMemoryInput,
  ListMemoryInput,
  UpdateMemoryInput,
} from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0).
const DEFAULT_LIMIT = 50;

export function listMemory(userId: string, opts: ListMemoryInput = {}) {
  return prisma.memoryItem.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(opts.category ? { category: opts.category } : {}),
      ...(opts.pinned !== undefined ? { pinned: opts.pinned } : {}),
    },
    orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getMemory(userId: string, id: string) {
  return prisma.memoryItem.findFirst({ where: { id, userId, deletedAt: null } });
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
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getMemory(userId, id);
}

export async function softDeleteMemory(userId: string, id: string) {
  const result = await prisma.memoryItem.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}
