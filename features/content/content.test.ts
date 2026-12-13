import { describe, expect, it, vi, beforeEach } from "vitest";

const { contentItem, getSession } = vi.hoisted(() => ({
  contentItem: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { contentItem } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { createContentSchema } from "./types";
import * as data from "./data";
import { createContentAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(contentItem)) fn.mockReset();
  getSession.mockReset();
});

describe("content validation (Rule 7)", () => {
  it("rejects an invalid platform", () => {
    expect(
      createContentSchema.safeParse({ title: "A", platform: "myspace" }).success,
    ).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(
      createContentSchema.safeParse({ title: "A", platform: "x", evil: 1 })
        .success,
    ).toBe(false);
  });

  it("accepts valid input and coerces scheduledFor to a Date", () => {
    const parsed = createContentSchema.safeParse({
      title: "A",
      platform: "youtube",
      scheduledFor: "2027-01-01T00:00:00.000Z",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.scheduledFor).toBeInstanceOf(Date);
  });
});

describe("content data — ownership (Rule 6)", () => {
  it("getContent scopes by id AND userId, excluding deleted", async () => {
    contentItem.findFirst.mockResolvedValue(null);
    await data.getContent("user_1", "c_1");
    expect(contentItem.findFirst).toHaveBeenCalledWith({
      where: { id: "c_1", userId: "user_1", deletedAt: null },
    });
  });

  it("listContent filters by userId, excludes deleted, caps results", async () => {
    contentItem.findMany.mockResolvedValue([]);
    await data.listContent("user_1", { status: "draft" });
    const arg = contentItem.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({
      userId: "user_1",
      deletedAt: null,
      status: "draft",
    });
    expect(arg.take).toBe(50);
  });
});

describe("content actions — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    const result = await createContentAction({ title: "A", platform: "x" });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(contentItem.create).not.toHaveBeenCalled();
  });
});
