import { describe, expect, it, vi, beforeEach } from "vitest";

const { script, getSession, userOwnsProject } = vi.hoisted(() => ({
  script: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
  userOwnsProject: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { script } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));
vi.mock("@/features/projects", () => ({ userOwnsProject }));

import { createScriptSchema } from "./types";
import * as data from "./data";
import { createScriptAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(script)) fn.mockReset();
  getSession.mockReset();
  userOwnsProject.mockReset();
});

describe("scripts validation (Rule 7)", () => {
  it("requires title and format, rejects unknown fields", () => {
    expect(createScriptSchema.safeParse({ title: "A" }).success).toBe(false);
    expect(
      createScriptSchema.safeParse({ title: "A", format: "yt", evil: 1 })
        .success,
    ).toBe(false);
  });
});

describe("scripts data — ownership (Rule 6)", () => {
  it("getScript scopes by id AND userId, excluding deleted", async () => {
    script.findFirst.mockResolvedValue(null);
    await data.getScript("user_1", "s_1");
    expect(script.findFirst).toHaveBeenCalledWith({
      where: { id: "s_1", userId: "user_1", deletedAt: null },
    });
  });
});

describe("scripts actions", () => {
  it("denies with no session (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    const result = await createScriptAction({ title: "A", format: "yt" });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(script.create).not.toHaveBeenCalled();
  });

  it("rejects a projectId the caller does not own (cross-feature Rule 6)", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    userOwnsProject.mockResolvedValue(false);
    const result = await createScriptAction({
      title: "A",
      format: "yt",
      projectId: "proj_other",
    });
    expect(result).toEqual({ ok: false, error: "Invalid project" });
    expect(script.create).not.toHaveBeenCalled();
  });

  it("creates when the project is owned", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    userOwnsProject.mockResolvedValue(true);
    script.create.mockResolvedValue({ id: "s_1" });
    const result = await createScriptAction({
      title: "A",
      format: "yt",
      projectId: "proj_mine",
    });
    expect(result).toEqual({ ok: true, data: { id: "s_1" } });
  });
});
