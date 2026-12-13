import { describe, expect, it, vi, beforeEach } from "vitest";

const { agentRun, agentStep } = vi.hoisted(() => ({
  agentRun: { create: vi.fn(), findMany: vi.fn(), findFirst: vi.fn(), updateMany: vi.fn(), count: vi.fn() },
  agentStep: { create: vi.fn(), count: vi.fn() },
}));
vi.mock("@/lib/db/client", () => ({ prisma: { agentRun, agentStep } }));

import { listRuns, prismaAgentStore } from "./data";

beforeEach(() => {
  for (const f of [...Object.values(agentRun), ...Object.values(agentStep)]) f.mockReset();
});

describe("agent data — ownership in the query (Rule 6)", () => {
  it("getRun filters by id AND userId", async () => {
    agentRun.findFirst.mockResolvedValue(null);
    expect(await prismaAgentStore.getRun("u1", "r1")).toBeNull();
    expect(agentRun.findFirst.mock.calls[0][0].where).toEqual({ id: "r1", userId: "u1" });
  });

  it("addStep refuses a run the user doesn't own and writes nothing", async () => {
    agentRun.count.mockResolvedValue(0);
    await expect(prismaAgentStore.addStep("intruder", "r1", { kind: "final" })).rejects.toThrow("run not found");
    expect(agentRun.count).toHaveBeenCalledWith({ where: { id: "r1", userId: "intruder" } });
    expect(agentStep.create).not.toHaveBeenCalled();
  });

  it("setRun and transition include userId; transition is compare-and-set on status", async () => {
    agentRun.updateMany.mockResolvedValue({ count: 1 });
    await prismaAgentStore.setRun("u1", "r1", { status: "succeeded", result: "x" });
    expect(agentRun.updateMany.mock.calls[0][0].where).toEqual({ id: "r1", userId: "u1" });

    expect(await prismaAgentStore.transition("u1", "r1", "awaiting_approval", "running")).toBe(true);
    expect(agentRun.updateMany.mock.calls[1][0].where).toEqual({ id: "r1", userId: "u1", status: "awaiting_approval" });

    agentRun.updateMany.mockResolvedValue({ count: 0 });
    expect(await prismaAgentStore.transition("u1", "r1", "awaiting_approval", "running")).toBe(false);
  });

  it("listRuns is cursor-paginated and user-scoped", async () => {
    agentRun.findMany.mockResolvedValue([{ id: "c" }, { id: "b" }, { id: "a" }]);
    const page = await listRuns("u1", 2, "cursor0");
    const arg = agentRun.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ userId: "u1" });
    expect(arg).toMatchObject({ take: 3, cursor: { id: "cursor0" }, skip: 1 });
    expect(page).toEqual({ items: [{ id: "c" }, { id: "b" }], nextCursor: "b" });
  });
});
