import { prisma } from "@/lib/db/client";
import type {
  CreateProjectInput,
  ListProjectsInput,
  UpdateProjectInput,
} from "./types";

// Every query is scoped by userId AND deletedAt: null — row-level ownership
// (Rule 6) and soft delete (Rule 0). Operations never touch a deleted row.

const DEFAULT_LIMIT = 50;

export function listProjects(userId: string, opts: ListProjectsInput = {}) {
  return prisma.project.findMany({
    where: { userId, deletedAt: null, ...(opts.status ? { status: opts.status } : {}) },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT, // row limit on every list query (Rule 18)
  });
}

export function getProject(userId: string, id: string) {
  return prisma.project.findFirst({ where: { id, userId, deletedAt: null } });
}

export async function userOwnsProject(userId: string, projectId: string) {
  const count = await prisma.project.count({
    where: { id: projectId, userId, deletedAt: null },
  });
  return count > 0;
}

export function createProject(userId: string, input: CreateProjectInput) {
  return prisma.project.create({ data: { ...input, userId } });
}

export async function updateProject(
  userId: string,
  id: string,
  input: UpdateProjectInput,
) {
  const result = await prisma.project.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getProject(userId, id);
}

// Archive = a reversible status (active/paused/archived), distinct from delete.
export async function archiveProject(userId: string, id: string) {
  const result = await prisma.project.updateMany({
    where: { id, userId, deletedAt: null },
    data: { status: "archived" },
  });
  if (result.count === 0) return null;
  return getProject(userId, id);
}

// Soft delete (Rule 0): mark deletedAt; the row stays for recovery/audit.
export async function softDeleteProject(userId: string, id: string) {
  const result = await prisma.project.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}
