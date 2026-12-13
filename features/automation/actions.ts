"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import {
  createWorkflowSchema,
  listWorkflowsSchema,
  updateWorkflowSchema,
} from "./types";

export async function createWorkflowAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createWorkflow>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createWorkflowSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.createWorkflow(userId, parsed.data));
}

export async function listWorkflowsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listWorkflows>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listWorkflowsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listWorkflows(userId, parsed.data));
}

export async function getWorkflowAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getWorkflow>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const workflow = await data.getWorkflow(userId, id);
  if (!workflow) return fail("Not found");
  return ok(workflow);
}

export async function updateWorkflowAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateWorkflow>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateWorkflowSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const workflow = await data.updateWorkflow(userId, id, parsed.data);
  if (!workflow) return fail("Not found");
  return ok(workflow);
}

export async function deleteWorkflowAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteWorkflow(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}

export async function listWorkflowRunsAction(
  workflowId: string,
): Promise<ActionResult<Awaited<ReturnType<typeof data.listRuns>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  return ok(await data.listRuns(userId, workflowId));
}

// Queues a pending run only; execution is gated (no executor yet).
export async function requestWorkflowRunAction(
  workflowId: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.requestRun>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const run = await data.requestRun(userId, workflowId);
  if (!run) return fail("Not found");
  return ok(run);
}
