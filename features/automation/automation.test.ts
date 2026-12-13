import { describe, expect, it, vi, beforeEach } from "vitest";

const { workflow, workflowRun, getSession } = vi.hoisted(() => ({
  workflow: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  workflowRun: { findMany: vi.fn(), create: vi.fn() },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { workflow, workflowRun } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { createWorkflowSchema, updateWorkflowSchema } from "./types";
import * as data from "./data";
import {
  createWorkflowAction,
  requestWorkflowRunAction,
  listWorkflowRunsAction,
} from "./actions";

beforeEach(() => {
  for (const fn of [
    ...Object.values(workflow),
    ...Object.values(workflowRun),
    getSession,
  ])
    fn.mockReset();
});

describe("automation validation (Rule 7)", () => {
  it("rejects unknown fields, bad trigger, nested config, empty update", () => {
    expect(
      createWorkflowSchema.safeParse({ name: "A", evil: 1 }).success,
    ).toBe(false);
    expect(
      createWorkflowSchema.safeParse({ name: "A", trigger: "webhook" }).success,
    ).toBe(false);
    expect(
      createWorkflowSchema.safeParse({ name: "A", config: { a: { b: 1 } } })
        .success,
    ).toBe(false);
    expect(updateWorkflowSchema.safeParse({}).success).toBe(false);
  });

  it("accepts a flat config", () => {
    expect(
      createWorkflowSchema.safeParse({
        name: "A",
        config: { cron: "0 9 * * *", retries: 3, notify: true },
      }).success,
    ).toBe(true);
  });
});

describe("automation data — scoped (Rule 6)", () => {
  it("get filters by userId + deletedAt", async () => {
    workflow.findFirst.mockResolvedValue(null);
    await data.getWorkflow("user_1", "w_1");
    expect(workflow.findFirst).toHaveBeenCalledWith({
      where: { id: "w_1", userId: "user_1", deletedAt: null },
    });
  });

  it("listRuns checks ownership through the workflow relation", async () => {
    workflowRun.findMany.mockResolvedValue([]);
    await data.listRuns("user_1", "w_1");
    expect(workflowRun.findMany.mock.calls[0][0].where).toEqual({
      workflowId: "w_1",
      workflow: { userId: "user_1", deletedAt: null },
    });
  });

  it("requestRun does not create a run for a workflow the user doesn't own", async () => {
    workflow.findFirst.mockResolvedValue(null);
    expect(await data.requestRun("user_1", "w_other")).toBeNull();
    expect(workflowRun.create).not.toHaveBeenCalled();
  });
});

describe("automation actions — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    expect(await createWorkflowAction({ name: "A" })).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(await requestWorkflowRunAction("w_1")).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(await listWorkflowRunsAction("w_1")).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(workflow.create).not.toHaveBeenCalled();
    expect(workflowRun.create).not.toHaveBeenCalled();
  });

  it("returns Not found (not 403) for another user's workflow run request", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    workflow.findFirst.mockResolvedValue(null);
    expect(await requestWorkflowRunAction("w_other")).toEqual({
      ok: false,
      error: "Not found",
    });
  });
});
