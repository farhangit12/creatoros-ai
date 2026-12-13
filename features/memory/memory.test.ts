import { describe, expect, it, vi, beforeEach } from "vitest";

const { memoryItem, getSession, rag } = vi.hoisted(() => ({
  memoryItem: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
  rag: { indexSource: vi.fn(), removeSource: vi.fn() },
}));

vi.mock("@/lib/db/client", () => ({ prisma: { memoryItem } }));
vi.mock("@/features/rag", () => rag);
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { createMemorySchema } from "./types";
import * as data from "./data";
import { createMemoryAction, deleteMemoryAction, updateMemoryAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(memoryItem)) fn.mockReset();
  getSession.mockReset();
  rag.indexSource.mockReset();
  rag.removeSource.mockReset();
});

describe("memory validation (Rule 7)", () => {
  it("rejects a missing field and unknown fields", () => {
    expect(createMemorySchema.safeParse({ title: "A" }).success).toBe(false);
    expect(
      createMemorySchema.safeParse({
        title: "A",
        content: "c",
        category: "x",
        evil: 1,
      }).success,
    ).toBe(false);
  });

  it("accepts valid input", () => {
    expect(
      createMemorySchema.safeParse({ title: "A", content: "c", category: "x" })
        .success,
    ).toBe(true);
  });
});

describe("memory data — ownership (Rule 6)", () => {
  it("getMemory scopes by id AND userId, excluding deleted", async () => {
    memoryItem.findFirst.mockResolvedValue(null);
    await data.getMemory("user_1", "m_1");
    expect(memoryItem.findFirst).toHaveBeenCalledWith({
      where: { id: "m_1", userId: "user_1", deletedAt: null },
    });
  });

  it("listMemory filters by userId, excludes deleted, caps results", async () => {
    memoryItem.findMany.mockResolvedValue([]);
    await data.listMemory("user_1");
    const arg = memoryItem.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ userId: "user_1", deletedAt: null });
    expect(arg.take).toBe(50);
  });

  it("softDeleteMemory marks deletedAt for the owner", async () => {
    memoryItem.updateMany.mockResolvedValue({ count: 1 });
    const result = await data.softDeleteMemory("user_1", "m_1");
    const arg = memoryItem.updateMany.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "m_1", userId: "user_1", deletedAt: null });
    expect(arg.data.deletedAt).toBeInstanceOf(Date);
    expect(result).toBe(true);
  });
});

describe("memory actions — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    const result = await createMemoryAction({
      title: "A",
      content: "c",
      category: "x",
    });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(memoryItem.create).not.toHaveBeenCalled();
  });
});

describe("memory -> retrieval index (long-term recall)", () => {
  beforeEach(() => getSession.mockResolvedValue({ user: { id: "user_1" } }));

  it("indexes a new memory under the caller's id", async () => {
    memoryItem.create.mockResolvedValue({ id: "m1", title: "Brand voice", content: "Friendly, punchy" });
    await createMemoryAction({ title: "Brand voice", content: "Friendly, punchy", category: "brand" });
    expect(rag.indexSource).toHaveBeenCalledWith("user_1", "memory", "m1", "Brand voice", "Brand voice\nFriendly, punchy");
  });

  it("re-indexes on update and removes the index on delete; does neither for another user's item", async () => {
    memoryItem.updateMany.mockResolvedValue({ count: 1 });
    memoryItem.findFirst.mockResolvedValue({ id: "m1", title: "T", content: "C" });
    await updateMemoryAction("m1", { title: "T" });
    expect(rag.indexSource).toHaveBeenCalledTimes(1);
    await deleteMemoryAction("m1");
    expect(rag.removeSource).toHaveBeenCalledWith("user_1", "m1");

    rag.indexSource.mockClear();
    rag.removeSource.mockClear();
    memoryItem.updateMany.mockResolvedValue({ count: 0 });
    expect(await updateMemoryAction("other", { title: "x" })).toEqual({ ok: false, error: "Not found" });
    expect(await deleteMemoryAction("other")).toEqual({ ok: false, error: "Not found" });
    expect(rag.indexSource).not.toHaveBeenCalled();
    expect(rag.removeSource).not.toHaveBeenCalled();
  });
});
