import { describe, expect, it, vi, beforeEach } from "vitest";

const { folder, file, getSession } = vi.hoisted(() => ({
  folder: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
    count: vi.fn(),
  },
  file: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { folder, file } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { createFileSchema } from "./types";
import * as data from "./data";
import { createFileAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(folder)) fn.mockReset();
  for (const fn of Object.values(file)) fn.mockReset();
  getSession.mockReset();
});

describe("files validation (Rule 7)", () => {
  it("requires metadata and enforces a size ceiling", () => {
    expect(createFileSchema.safeParse({ name: "a.png" }).success).toBe(false);
    expect(
      createFileSchema.safeParse({
        name: "a.png",
        mimeType: "image/png",
        size: 999_999_999_999,
        storageKey: "k",
      }).success,
    ).toBe(false);
  });

  it("accepts valid metadata", () => {
    expect(
      createFileSchema.safeParse({
        name: "a.png",
        mimeType: "image/png",
        size: 1024,
        storageKey: "uploads/a.png",
      }).success,
    ).toBe(true);
  });
});

describe("files data — ownership (Rule 6)", () => {
  it("getFile scopes by id AND userId, excluding deleted", async () => {
    file.findFirst.mockResolvedValue(null);
    await data.getFile("user_1", "f_1");
    expect(file.findFirst).toHaveBeenCalledWith({
      where: { id: "f_1", userId: "user_1", deletedAt: null },
    });
  });

  it("userOwnsFolder checks id + userId + not deleted", async () => {
    folder.count.mockResolvedValue(1);
    expect(await data.userOwnsFolder("user_1", "fo_1")).toBe(true);
    expect(folder.count).toHaveBeenCalledWith({
      where: { id: "fo_1", userId: "user_1", deletedAt: null },
    });
  });
});

describe("files actions", () => {
  it("denies with no session (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    const result = await createFileAction({
      name: "a.png",
      mimeType: "image/png",
      size: 1,
      storageKey: "k",
    });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(file.create).not.toHaveBeenCalled();
  });

  it("rejects a folderId the caller does not own (cross-ownership Rule 6)", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    folder.count.mockResolvedValue(0);
    const result = await createFileAction({
      name: "a.png",
      mimeType: "image/png",
      size: 1,
      storageKey: "k",
      folderId: "fo_other",
    });
    expect(result).toEqual({ ok: false, error: "Invalid folder" });
    expect(file.create).not.toHaveBeenCalled();
  });
});
