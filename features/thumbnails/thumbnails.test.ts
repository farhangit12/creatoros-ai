import { describe, expect, it, vi, beforeEach } from "vitest";

const { thumbnail, getSession, userOwnsProject } = vi.hoisted(() => ({
  thumbnail: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
  userOwnsProject: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { thumbnail } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));
vi.mock("@/features/projects", () => ({ userOwnsProject }));

import { createThumbnailSchema } from "./types";
import * as data from "./data";
import { createThumbnailAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(thumbnail)) fn.mockReset();
  getSession.mockReset();
  userOwnsProject.mockReset();
});

describe("thumbnails validation (Rule 7)", () => {
  it("requires a prompt and rejects a bad imageUrl", () => {
    expect(createThumbnailSchema.safeParse({}).success).toBe(false);
    expect(
      createThumbnailSchema.safeParse({ prompt: "p", imageUrl: "not-a-url" })
        .success,
    ).toBe(false);
  });
});

describe("thumbnails data — ownership (Rule 6)", () => {
  it("getThumbnail scopes by id AND userId, excluding deleted", async () => {
    thumbnail.findFirst.mockResolvedValue(null);
    await data.getThumbnail("user_1", "t_1");
    expect(thumbnail.findFirst).toHaveBeenCalledWith({
      where: { id: "t_1", userId: "user_1", deletedAt: null },
    });
  });
});

describe("thumbnails actions", () => {
  it("denies with no session (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    const result = await createThumbnailAction({ prompt: "p" });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(thumbnail.create).not.toHaveBeenCalled();
  });

  it("rejects a projectId the caller does not own (Rule 6)", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    userOwnsProject.mockResolvedValue(false);
    const result = await createThumbnailAction({
      prompt: "p",
      projectId: "proj_other",
    });
    expect(result).toEqual({ ok: false, error: "Invalid project" });
    expect(thumbnail.create).not.toHaveBeenCalled();
  });
});
