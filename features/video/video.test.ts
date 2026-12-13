import { describe, expect, it, vi, beforeEach } from "vitest";

const { videoAsset, getSession, userOwnsProject } = vi.hoisted(() => ({
  videoAsset: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
  userOwnsProject: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { videoAsset } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));
vi.mock("@/features/projects", () => ({ userOwnsProject }));

import { createVideoSchema } from "./types";
import * as data from "./data";
import { createVideoAction, deleteVideoAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(videoAsset)) fn.mockReset();
  getSession.mockReset();
  userOwnsProject.mockReset();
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
