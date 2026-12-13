import { prisma } from "@/lib/db/client";
import type {
  CreateProjectInput,
  ListProjectsInput,
  UpdateProjectInput,
} from "./types";

// Every query is scoped by userId — row-level ownership enforced in the query
// (Rule 6). A row that isn't the caller's simply isn't found.

const DEFAULT_LIMIT = 50;

export function listProjects(userId: string, opts: ListProjectsInput = {}) {
  return prisma.project.findMany({
    where: { userId, ...(opts.status ? { status: opts.status } : {}) },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT, // row limit on every list query (Rule 18)
  });
}

export function getProject(userId: string, id: string) {
  return prisma.project.findFirst({ where: { id, userId } });
}

export async function userOwnsProject(userId: string, projectId: string) {
  const count = await prisma.project.count({ where: { id: projectId, userId } });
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
    where: { id, userId },
    data: input,
  });
  if (result.count === 0) return null;
  return getProject(userId, id);
}

// Soft-delete: archive rather than destroy (Rule 0). Reversible via updateProject.
export async function archiveProject(userId: string, id: string) {
  const result = await prisma.project.updateMany({
    where: { id, userId },
    data: { status: "archived" },
  });
  if (result.count === 0) return null;
  return getProject(userId, id);
}
