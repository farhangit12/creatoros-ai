import { prisma } from "@/lib/db/client";
import { pageArgs, toPage } from "@/lib/ds/pagination";
import type { AgentStore, RunRecord, RunStatus, StepRecord } from "@/lib/agent/loop";
import type { Prisma } from "@/app/generated/prisma/client";

// Every query is scoped by userId (Rule 6); steps are reached only through a run
// the caller owns. Agent runs are an audit trail, so there is no delete path.
const MAX_STEPS = 200;

export function createRun(userId: string, goal: string) {
  return prisma.agentRun.create({ data: { userId, goal }, select: { id: true } });
}

export async function listRuns(userId: string, limit = 20, cursor?: string) {
  const rows = await prisma.agentRun.findMany({
    where: { userId },
    select: { id: true, goal: true, status: true, createdAt: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    ...pageArgs(limit, cursor),
  });
  return toPage(rows, limit);
}

export const prismaAgentStore: AgentStore = {
  async getRun(userId, runId): Promise<RunRecord | null> {
    const run = await prisma.agentRun.findFirst({
      where: { id: runId, userId },
      select: {
        id: true, goal: true, status: true, result: true,
        steps: { orderBy: { index: "asc" }, take: MAX_STEPS, select: { index: true, kind: true, tool: true, input: true, output: true } },
      },
    });
    if (!run) return null;
    return {
      ...run,
      steps: run.steps.map((s): StepRecord => ({
        index: s.index,
        kind: s.kind as StepRecord["kind"],
        tool: s.tool ?? undefined,
        input: s.input ?? undefined,
        output: s.output ?? undefined,
      })),
    };
  },

  async addStep(userId, runId, step) {
    const owned = await prisma.agentRun.count({ where: { id: runId, userId } });
    if (!owned) throw new Error("run not found");
    const index = await prisma.agentStep.count({ where: { runId } });
    await prisma.agentStep.create({
      data: {
        runId, index, kind: step.kind, tool: step.tool, output: step.output,
        input: step.input === undefined ? undefined : (step.input as Prisma.InputJsonValue),
      },
    });
  },

  async setRun(userId, runId, patch) {
    await prisma.agentRun.updateMany({
      where: { id: runId, userId },
      data: { status: patch.status, ...(patch.result !== undefined ? { result: patch.result } : {}) },
    });
  },

  async transition(userId, runId, from: RunStatus, to: RunStatus) {
    const r = await prisma.agentRun.updateMany({ where: { id: runId, userId, status: from }, data: { status: to } });
    return r.count > 0;
  },
};
