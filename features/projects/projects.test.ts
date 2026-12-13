import { describe, expect, it, vi, beforeEach } from "vitest";

const { project, getSession } = vi.hoisted(() => ({
  project: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { project } }));
vi.mock("@/lib/auth/session", () => ({
  getCurrentSession: () => getSession(),
}));

import { createProjectSchema, updateProjectSchema } from "./types";
import * as data from "./data";
import {
  createProjectAction,
  getProjectAction,
  archiveProjectAction,
} from "./actions";

beforeEach(() => {
  for (const fn of Object.values(project)) fn.mockReset();
  getSession.mockReset();
});

describe("validation (Rule 7)", () => {
  it("rejects an empty name", () => {
    expect(createProjectSchema.safeParse({ name: "" }).success).toBe(false);
  });

  it("rejects an over-long name", () => {
    expect(
      createProjectSchema.safeParse({ name: "x".repeat(101) }).success,
    ).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(
      createProjectSchema.safeParse({ name: "A", evil: true }).success,
    ).toBe(false);
  });

  it("rejects a bad color", () => {
    expect(
      createProjectSchema.safeParse({ name: "A", color: "red" }).success,
    ).toBe(false);
  });

  it("accepts valid input and applies the default color", () => {
    const parsed = createProjectSchema.safeParse({ name: "My project" });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.color).toBe("#4F7CFF");
  });

  it("rejects an empty update", () => {
    expect(updateProjectSchema.safeParse({}).success).toBe(false);
  });
});

describe("data layer — ownership in the query (Rule 6)", () => {
  it("getProject scopes by id AND userId, excluding deleted", async () => {
    project.findFirst.mockResolvedValue(null);
    await data.getProject("user_1", "proj_1");
    expect(project.findFirst).toHaveBeenCalledWith({
      where: { id: "proj_1", userId: "user_1", deletedAt: null },
    });
  });

  it("listProjects filters by userId, excludes deleted, caps the result (Rule 18)", async () => {
    project.findMany.mockResolvedValue([]);
    await data.listProjects("user_1");
    const arg = project.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ userId: "user_1", deletedAt: null });
    expect(arg.take).toBe(50);
  });

  it("softDeleteProject marks deletedAt for the owner", async () => {
    project.updateMany.mockResolvedValue({ count: 1 });
    const result = await data.softDeleteProject("user_1", "proj_1");
    const arg = project.updateMany.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "proj_1", userId: "user_1", deletedAt: null });
    expect(arg.data.deletedAt).toBeInstanceOf(Date);
    expect(result).toBe(true);
  });

  it("createProject injects the owner's userId", async () => {
    project.create.mockResolvedValue({ id: "p" });
    await data.createProject("user_1", { name: "A", color: "#4F7CFF" });
    expect(project.create).toHaveBeenCalledWith({
      data: { name: "A", color: "#4F7CFF", userId: "user_1" },
    });
  });

  it("archiveProject sets status and returns null when not owned", async () => {
    project.updateMany.mockResolvedValue({ count: 0 });
    const result = await data.archiveProject("user_1", "proj_x");
    expect(project.updateMany).toHaveBeenCalledWith({
      where: { id: "proj_x", userId: "user_1", deletedAt: null },
      data: { status: "archived" },
    });
    expect(result).toBeNull();
  });
});

describe("actions — deny by default (Rule 8)", () => {
  it("createProjectAction refuses with no session, without touching data", async () => {
    getSession.mockResolvedValue(null);
    const result = await createProjectAction({ name: "A" });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(project.create).not.toHaveBeenCalled();
  });

  it("getProjectAction returns Not found (not 403) for a missing/other-user row", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    project.findFirst.mockResolvedValue(null);
    const result = await getProjectAction("proj_x");
    expect(result).toEqual({ ok: false, error: "Not found" });
  });

  it("archiveProjectAction archives for the signed-in owner", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    project.updateMany.mockResolvedValue({ count: 1 });
    project.findFirst.mockResolvedValue({ id: "proj_1", status: "archived" });
    const result = await archiveProjectAction("proj_1");
    expect(result).toEqual({
      ok: true,
      data: { id: "proj_1", status: "archived" },
    });
  });
});
