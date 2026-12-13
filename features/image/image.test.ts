import { describe, expect, it, vi, beforeEach } from "vitest";

const { imageAsset, getSession, userOwnsProject, credits } = vi.hoisted(() => ({
  imageAsset: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
  userOwnsProject: vi.fn(),
  credits: { consumeCredits: vi.fn(), refundCredits: vi.fn() },
}));

vi.mock("@/lib/db/client", () => ({ prisma: { imageAsset } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));
vi.mock("@/features/projects", () => ({ userOwnsProject }));
vi.mock("@/features/credits", () => credits);

import { fakeAiProvider } from "@/lib/ai/provider";
import { createImageSchema } from "./types";
import * as data from "./data";
import { createImageAction, deleteImageAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(imageAsset)) fn.mockReset();
  getSession.mockReset();
  userOwnsProject.mockReset();
  credits.consumeCredits.mockReset();
  credits.refundCredits.mockReset();
  vi.restoreAllMocks();
});

describe("image validation (Rule 7)", () => {
  it("rejects empty prompt and client-supplied url/status", () => {
    expect(createImageSchema.safeParse({ prompt: "" }).success).toBe(false);
    expect(
      createImageSchema.safeParse({ prompt: "a cat", url: "http://x" }).success,
    ).toBe(false);
    expect(
      createImageSchema.safeParse({ prompt: "a cat", status: "ready" }).success,
    ).toBe(false);
  });
});

describe("image data — scoped (Rule 6)", () => {
  it("get filters by userId + deletedAt", async () => {
    imageAsset.findFirst.mockResolvedValue(null);
    await data.getImage("user_1", "i_1");
    expect(imageAsset.findFirst).toHaveBeenCalledWith({
      where: { id: "i_1", userId: "user_1", deletedAt: null },
    });
  });

  it("soft delete is scoped and sets deletedAt", async () => {
    imageAsset.updateMany.mockResolvedValue({ count: 1 });
    await data.softDeleteImage("user_1", "i_1");
    const arg = imageAsset.updateMany.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "i_1", userId: "user_1", deletedAt: null });
    expect(arg.data.deletedAt).toBeInstanceOf(Date);
  });
});

describe("image actions", () => {
  it("deny by default (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    expect(await createImageAction({ prompt: "a cat" })).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(await deleteImageAction("i_1")).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(imageAsset.create).not.toHaveBeenCalled();
  });

  it("rejects a project the user does not own", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    userOwnsProject.mockResolvedValue(false);
    const result = await createImageAction({ prompt: "a cat", projectId: "p_other" });
    expect(result).toEqual({ ok: false, error: "Invalid project" });
    expect(imageAsset.create).not.toHaveBeenCalled();
  });
});

describe("image generation — metering + mock provider", () => {
  beforeEach(() => getSession.mockResolvedValue({ user: { id: "user_1" } }));

  it("refuses without spending or creating when credits are insufficient", async () => {
    credits.consumeCredits.mockResolvedValue(false);
    const result = await createImageAction({ prompt: "p" });
    expect(result).toEqual({ ok: false, error: "Insufficient credits" });
    expect(imageAsset.create).not.toHaveBeenCalled();
  });

  it("spends credits, generates via the fake, and marks the record ready", async () => {
    credits.consumeCredits.mockResolvedValue(true);
    imageAsset.create.mockResolvedValue({ id: "a_1" });
    imageAsset.updateMany.mockResolvedValue({ count: 1 });
    imageAsset.findFirst.mockResolvedValue({ id: "a_1", status: "ready" });
    const result = await createImageAction({ prompt: "p" });
    expect(result).toEqual({ ok: true, data: { id: "a_1", status: "ready" } });
    expect(credits.refundCredits).not.toHaveBeenCalled();
    expect(imageAsset.updateMany.mock.calls[0][0].data.status).toBe("ready");
    expect(imageAsset.updateMany.mock.calls[0][0].data.url).toMatch(/^https:/);
  });

  it("refunds and marks failed when the provider throws", async () => {
    credits.consumeCredits.mockResolvedValue(true);
    imageAsset.create.mockResolvedValue({ id: "a_1" });
    imageAsset.updateMany.mockResolvedValue({ count: 1 });
    vi.spyOn(fakeAiProvider, "generateImage").mockRejectedValue(new Error("boom"));
    const result = await createImageAction({ prompt: "p" });
    expect(result).toEqual({ ok: false, error: "Generation failed" });
    expect(credits.refundCredits).toHaveBeenCalledTimes(1);
    expect(imageAsset.updateMany.mock.calls[0][0].data.status).toBe("failed");
  });

  it("rejects a non-https provider URL (untrusted output)", async () => {
    credits.consumeCredits.mockResolvedValue(true);
    imageAsset.create.mockResolvedValue({ id: "a_1" });
    imageAsset.updateMany.mockResolvedValue({ count: 1 });
    vi.spyOn(fakeAiProvider, "generateImage").mockResolvedValue({ url: "javascript:alert(1)" });
    const result = await createImageAction({ prompt: "p" });
    expect(result).toEqual({ ok: false, error: "Generation failed" });
    expect(credits.refundCredits).toHaveBeenCalledTimes(1);
  });
});
