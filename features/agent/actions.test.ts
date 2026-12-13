import { describe, expect, it, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => {
  type Run = { id: string; userId: string; goal: string; status: string; result?: string | null; steps: { index: number }[] };
  const runs = new Map<string, Run>();
  let n = 0;
  const own = (u: string, id: string) => (runs.get(id)?.userId === u ? runs.get(id)! : null);
  return {
    runs,
    createRun: vi.fn(async (userId: string, goal: string) => {
      const id = `r${++n}`;
      runs.set(id, { id, userId, goal, status: "running", steps: [] });
      return { id };
    }),
    store: {
      getRun: async (u: string, id: string) => { const r = own(u, id); return r ? structuredClone(r) : null; },
      addStep: async (u: string, id: string, s: object) => { const r = own(u, id)!; r.steps.push({ ...s, index: r.steps.length }); },
      setRun: async (u: string, id: string, p: { status: string; result?: string }) => { const r = own(u, id)!; r.status = p.status; if (p.result !== undefined) r.result = p.result; },
      transition: async (u: string, id: string, from: string, to: string) => { const r = own(u, id); if (!r || r.status !== from) return false; r.status = to; return true; },
    },
    getSession: vi.fn(),
    consumeCredits: vi.fn(),
    refundCredits: vi.fn(),
    retrieve: vi.fn(),
    createMemoryAction: vi.fn(),
    listRuns: vi.fn(),
  };
});

vi.mock("./data", () => ({ createRun: h.createRun, prismaAgentStore: h.store, listRuns: h.listRuns }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => h.getSession() }));
vi.mock("@/features/credits", () => ({ consumeCredits: h.consumeCredits, refundCredits: h.refundCredits }));
vi.mock("@/features/rag", () => ({ retrieve: h.retrieve }));
vi.mock("@/features/memory", () => ({ createMemoryAction: h.createMemoryAction }));

import {
  approveAgentRunAction, getAgentRunAction, listAgentRunsAction, startAgentRunAction,
} from "./actions";
import { startRunSchema } from "./types";

let user = 0;
const signIn = () => {
  const id = `user_${++user}`; // fresh user each test => independent rate-limit buckets
  h.getSession.mockResolvedValue({ user: { id } });
  return id;
};

beforeEach(() => {
  h.runs.clear();
  for (const f of [h.createRun, h.getSession, h.consumeCredits, h.refundCredits, h.retrieve, h.createMemoryAction, h.listRuns]) f.mockClear();
  h.consumeCredits.mockResolvedValue(true);
  h.retrieve.mockResolvedValue([{ title: "Doc", sourceType: "document", content: "thumbnail tips", sourceId: "s", score: 0.9 }]);
  h.createMemoryAction.mockResolvedValue({ ok: true, data: { id: "mem1" } });
});

describe("agent validation (Rule 7)", () => {
  it("bounds goal, rejects unknown fields", () => {
    expect(startRunSchema.safeParse({ goal: "" }).success).toBe(false);
    expect(startRunSchema.safeParse({ goal: "x".repeat(1001) }).success).toBe(false);
    expect(startRunSchema.safeParse({ goal: "ok", userId: "u" }).success).toBe(false);
    expect(startRunSchema.safeParse({ goal: "ok", idempotencyKey: "short" }).success).toBe(false);
  });
});

describe("agent actions — deny by default (Rule 8)", () => {
  it("refuses everything without a session", async () => {
    h.getSession.mockResolvedValue(null);
    const unauthorized = { ok: false, error: "Unauthorized" };
    expect(await startAgentRunAction({ goal: "x" })).toEqual(unauthorized);
    expect(await approveAgentRunAction("r1", { approve: true })).toEqual(unauthorized);
    expect(await getAgentRunAction("r1")).toEqual(unauthorized);
    expect(await listAgentRunsAction()).toEqual(unauthorized);
    expect(h.createRun).not.toHaveBeenCalled();
  });
});

describe("agent actions", () => {
  it("runs a safe goal to completion, reading only via the rag entry, metering each planner call", async () => {
    const id = signIn();
    const r = await startAgentRunAction({ goal: "what are my thumbnail tips" });
    expect(r.ok && r.data.status).toBe("succeeded");
    expect(h.retrieve).toHaveBeenCalledWith(id, "what are my thumbnail tips", 4);
    expect(h.consumeCredits).toHaveBeenCalledTimes(2); // tool decision + final decision
  });

  it("a goal that wants to save memory pauses for approval; nothing is written until approved", async () => {
    signIn();
    const r = await startAgentRunAction({ goal: "please remember I prefer short videos" });
    expect(r.ok && r.data.status).toBe("awaiting_approval");
    expect(h.createMemoryAction).not.toHaveBeenCalled();

    const runId = r.ok ? r.data.id : "";
    const approved = await approveAgentRunAction(runId, { approve: true });
    expect(approved.ok && approved.data.status).toBe("succeeded");
    expect(h.createMemoryAction).toHaveBeenCalledTimes(1);

    expect(await approveAgentRunAction(runId, { approve: true })).toEqual({ ok: false, error: "Not awaiting approval" });
    expect(h.createMemoryAction).toHaveBeenCalledTimes(1);
  });

  it("rejection leaves memory untouched", async () => {
    signIn();
    const r = await startAgentRunAction({ goal: "remember this" });
    const rejected = await approveAgentRunAction(r.ok ? r.data.id : "", { approve: false });
    expect(rejected.ok && rejected.data.status).toBe("rejected");
    expect(h.createMemoryAction).not.toHaveBeenCalled();
  });

  it("returns Not found (not 403) for another user's run, for read and approve", async () => {
    signIn();
    const r = await startAgentRunAction({ goal: "remember this" });
    const runId = r.ok ? r.data.id : "";
    signIn(); // a different user
    expect(await getAgentRunAction(runId)).toEqual({ ok: false, error: "Not found" });
    expect(await approveAgentRunAction(runId, { approve: true })).toEqual({ ok: false, error: "Not found" });
    expect(h.createMemoryAction).not.toHaveBeenCalled();
  });

  it("idempotency key prevents a second run (and second charge) on retry", async () => {
    signIn();
    const key = "idem-key-12345";
    const a = await startAgentRunAction({ goal: "tips", idempotencyKey: key });
    const b = await startAgentRunAction({ goal: "tips", idempotencyKey: key });
    expect(a.ok && b.ok && a.data.id === b.data.id).toBe(true);
    expect(h.createRun).toHaveBeenCalledTimes(1);
  });

  it("rate-limits bursts of runs per user", async () => {
    signIn();
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await startAgentRunAction({ goal: `g${i}` }));
    expect(results.filter((r) => r.ok)).toHaveLength(3);
    expect(results[4]).toEqual({ ok: false, error: "Rate limited" });
  });

  it("stops cleanly when the user is out of credits", async () => {
    signIn();
    h.consumeCredits.mockResolvedValue(false);
    const r = await startAgentRunAction({ goal: "anything" });
    expect(r.ok && r.data.result).toBe("Insufficient credits");
    expect(h.retrieve).not.toHaveBeenCalled();
  });
});
