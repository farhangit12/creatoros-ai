import { describe, expect, it, vi, beforeEach } from "vitest";

const { videoAsset, getSession, userOwnsProject, credits } = vi.hoisted(() => ({
  videoAsset: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
  userOwnsProject: vi.fn(),
  credits: { consumeCredits: vi.fn(), refundCredits: vi.fn() },
}));

vi.mock("@/lib/db/client", () => ({ prisma: { videoAsset } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));
vi.mock("@/features/projects", () => ({ userOwnsProject }));
vi.mock("@/features/credits", () => credits);

import { fakeAiProvider } from "@/lib/ai/provider";
import { createVideoSchema } from "./types";
import * as data from "./data";
import { createVideoAction, deleteVideoAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(videoAsset)) fn.mockReset();
  getSession.mockReset();
  userOwnsProject.mockReset();
  credits.consumeCredits.mockReset();
  credits.refundCredits.mockReset();
  vi.restoreAllMocks();
});

describe("video validation (Rule 7)", () => {
  it("rejects empty prompt and client-supplied server-owned fields", () => {
    expect(createVideoSchema.safeParse({ prompt: "" }).success).toBe(false);
    expect(
      createVideoSchema.safeParse({ prompt: "a clip", url: "http://x" }).success,
    ).toBe(false);
    expect(
      createVideoSchema.safeParse({ prompt: "a clip", durationSec: 5 }).success,
    ).toBe(false);
  });
});

describe("video data — scoped (Rule 6)", () => {
  it("get filters by userId + deletedAt", async () => {
    videoAsset.findFirst.mockResolvedValue(null);
    await data.getVideo("user_1", "v_1");
    expect(videoAsset.findFirst).toHaveBeenCalledWith({
      where: { id: "v_1", userId: "user_1", deletedAt: null },
    });
  });

  it("soft delete is scoped and sets deletedAt", async () => {
    videoAsset.updateMany.mockResolvedValue({ count: 1 });
    await data.softDeleteVideo("user_1", "v_1");
    const arg = videoAsset.updateMany.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "v_1", userId: "user_1", deletedAt: null });
    expect(arg.data.deletedAt).toBeInstanceOf(Date);
  });
});

describe("video actions", () => {
  it("deny by default (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    expect(await createVideoAction({ prompt: "a clip" })).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(await deleteVideoAction("v_1")).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(videoAsset.create).not.toHaveBeenCalled();
  });

  it("rejects a project the user does not own", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    userOwnsProject.mockResolvedValue(false);
    const result = await createVideoAction({ prompt: "a clip", projectId: "p_other" });
    expect(result).toEqual({ ok: false, error: "Invalid project" });
    expect(videoAsset.create).not.toHaveBeenCalled();
  });
});

describe("video generation — metering + mock provider", () => {
  beforeEach(() => getSession.mockResolvedValue({ user: { id: "user_1" } }));

  it("refuses without spending or creating when credits are insufficient", async () => {
    credits.consumeCredits.mockResolvedValue(false);
    const result = await createVideoAction({ prompt: "p" });
    expect(result).toEqual({ ok: false, error: "Insufficient credits" });
    expect(videoAsset.create).not.toHaveBeenCalled();
  });

  it("spends credits, generates via the fake, and marks the record ready", async () => {
    credits.consumeCredits.mockResolvedValue(true);
    videoAsset.create.mockResolvedValue({ id: "a_1" });
    videoAsset.updateMany.mockResolvedValue({ count: 1 });
    videoAsset.findFirst.mockResolvedValue({ id: "a_1", status: "ready" });
    const result = await createVideoAction({ prompt: "p" });
    expect(result).toEqual({ ok: true, data: { id: "a_1", status: "ready" } });
    expect(credits.refundCredits).not.toHaveBeenCalled();
    expect(videoAsset.updateMany.mock.calls[0][0].data.status).toBe("ready");
    expect(videoAsset.updateMany.mock.calls[0][0].data.url).toMatch(/^https:/);
  });

  it("refunds and marks failed when the provider throws", async () => {
    credits.consumeCredits.mockResolvedValue(true);
    videoAsset.create.mockResolvedValue({ id: "a_1" });
    videoAsset.updateMany.mockResolvedValue({ count: 1 });
    vi.spyOn(fakeAiProvider, "generateVideo").mockRejectedValue(new Error("boom"));
    const result = await createVideoAction({ prompt: "p" });
    expect(result).toEqual({ ok: false, error: "Generation failed" });
    expect(credits.refundCredits).toHaveBeenCalledTimes(1);
    expect(videoAsset.updateMany.mock.calls[0][0].data.status).toBe("failed");
  });

  it("rejects a non-https provider URL (untrusted output)", async () => {
    credits.consumeCredits.mockResolvedValue(true);
    videoAsset.create.mockResolvedValue({ id: "a_1" });
    videoAsset.updateMany.mockResolvedValue({ count: 1 });
    vi.spyOn(fakeAiProvider, "generateVideo").mockResolvedValue({ url: "javascript:alert(1)", durationSec: 5 });
    const result = await createVideoAction({ prompt: "p" });
    expect(result).toEqual({ ok: false, error: "Generation failed" });
    expect(credits.refundCredits).toHaveBeenCalledTimes(1);
  });
});
