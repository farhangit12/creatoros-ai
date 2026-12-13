import { prisma } from "@/lib/db/client";
import type {
  CreateScriptInput,
  ListScriptsInput,
  UpdateScriptInput,
} from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0). projectId
// ownership is checked in the action before these run.
const DEFAULT_LIMIT = 50;

export function listScripts(userId: string, opts: ListScriptsInput = {}) {
  return prisma.script.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(opts.projectId ? { projectId: opts.projectId } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getScript(userId: string, id: string) {
  return prisma.script.findFirst({ where: { id, userId, deletedAt: null } });
}

export function createScript(userId: string, input: CreateScriptInput) {
  return prisma.script.create({ data: { ...input, userId } });
}

export async function updateScript(
  userId: string,
  id: string,
  input: UpdateScriptInput,
) {
  const result = await prisma.script.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getScript(userId, id);
}

export async function softDeleteScript(userId: string, id: string) {
  const result = await prisma.script.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}
