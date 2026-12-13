import { prisma } from "@/lib/db/client";
import type {
  CreateScriptInput,
  ListScriptsInput,
  UpdateScriptInput,
} from "./types";

// All queries scoped by userId (Rule 6). projectId ownership is checked in the
// action before these run. No hard delete yet (Rule 0).
const DEFAULT_LIMIT = 50;

export function listScripts(userId: string, opts: ListScriptsInput = {}) {
  return prisma.script.findMany({
    where: { userId, ...(opts.projectId ? { projectId: opts.projectId } : {}) },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getScript(userId: string, id: string) {
  return prisma.script.findFirst({ where: { id, userId } });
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
    where: { id, userId },
    data: input,
  });
  if (result.count === 0) return null;
  return getScript(userId, id);
}
