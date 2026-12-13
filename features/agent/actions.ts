"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { advance, NotAwaitingApprovalError, resolveApproval, type AgentDeps, type RunRecord } from "@/lib/agent/loop";
import { mockPlanner } from "@/lib/agent/mock-planner";
import { CREDIT_COST } from "@/lib/ai/provider";
import { RateLimiter } from "@/lib/ds/rate-limit";
import { runOnce } from "@/lib/ds/idempotency";
import { consumeCredits, refundCredits } from "@/features/credits";
import * as data from "./data";
import { agentTools } from "./tools";
import { approveSchema, listRunsSchema, startRunSchema } from "./types";

// 3 runs burst, then 1 per 20s per user. Each planner call also costs credits.
const startLimiter = new RateLimiter(3, 3 / 60);

// Single swap point: return an LLM-backed planner here once keys exist.
const getPlanner = () => mockPlanner;

const depsFor = (userId: string): AgentDeps => ({
  store: data.prismaAgentStore,
  planner: getPlanner(),
  tools: agentTools,
  charge: () => consumeCredits(userId, CREDIT_COST.chat),
  refund: () => refundCredits(userId, CREDIT_COST.chat),
});

export async function startAgentRunAction(input: unknown): Promise<ActionResult<RunRecord>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = startRunSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const start = async () => {
    if (!startLimiter.take(userId).allowed) return null;
    const { id } = await data.createRun(userId, parsed.data.goal);
    return advance(depsFor(userId), userId, id);
  };
  const run = parsed.data.idempotencyKey ? await runOnce(userId, `agent:${parsed.data.idempotencyKey}`, start) : await start();
  return run ? ok(run) : fail("Rate limited");
}

export async function approveAgentRunAction(runId: string, input: unknown): Promise<ActionResult<RunRecord>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = approveSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  try {
    const run = await resolveApproval(depsFor(userId), userId, runId, parsed.data.approve);
    return run ? ok(run) : fail("Not found");
  } catch (e) {
    if (e instanceof NotAwaitingApprovalError) return fail("Not awaiting approval");
    throw e;
  }
}

export async function getAgentRunAction(runId: string): Promise<ActionResult<RunRecord>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const run = await data.prismaAgentStore.getRun(userId, runId);
  return run ? ok(run) : fail("Not found");
}

export async function listAgentRunsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listRuns>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listRunsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listRuns(userId, parsed.data.limit, parsed.data.cursor));
}
