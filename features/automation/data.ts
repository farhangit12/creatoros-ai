import { prisma } from "@/lib/db/client";
import type {
  CreateWorkflowInput,
  ListWorkflowsInput,
  UpdateWorkflowInput,
} from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0).
// WorkflowRun has no userId; ownership is checked through its workflow.
const DEFAULT_LIMIT = 50;
const RUN_LIMIT = 50;

export function listWorkflows(userId: string, opts: ListWorkflowsInput = {}) {
  return prisma.workflow.findMany({
    where: { userId, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getWorkflow(userId: string, id: string) {
  return prisma.workflow.findFirst({ where: { id, userId, deletedAt: null } });
}

export function createWorkflow(userId: string, input: CreateWorkflowInput) {
  return prisma.workflow.create({
    data: { ...input, config: input.config ?? {}, userId },
  });
}

export async function updateWorkflow(
  userId: string,
  id: string,
  input: UpdateWorkflowInput,
) {
  const result = await prisma.workflow.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getWorkflow(userId, id);
}

export async function softDeleteWorkflow(userId: string, id: string) {
  const result = await prisma.workflow.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}

export function listRuns(userId: string, workflowId: string) {
  return prisma.workflowRun.findMany({
    where: { workflowId, workflow: { userId, deletedAt: null } },
    orderBy: { startedAt: "desc" },
    take: RUN_LIMIT,
  });
}

// Records a pending run. There is no executor yet (gated), so it stays pending.
export async function requestRun(userId: string, workflowId: string) {
  const workflow = await getWorkflow(userId, workflowId);
  if (!workflow) return null;
  return prisma.workflowRun.create({ data: { workflowId } });
}
