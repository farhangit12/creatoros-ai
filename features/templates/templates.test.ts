import { describe, expect, it, vi, beforeEach } from "vitest";

const { template, getSession } = vi.hoisted(() => ({
  template: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { template } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { createTemplateSchema } from "./types";
import * as data from "./data";
import { createTemplateAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(template)) fn.mockReset();
  getSession.mockReset();
});

describe("templates validation (Rule 7)", () => {
  it("requires name/category/body, rejects unknown fields", () => {
    expect(createTemplateSchema.safeParse({ name: "A" }).success).toBe(false);
    expect(
      createTemplateSchema.safeParse({
        name: "A",
        category: "script",
        body: "b",
        evil: 1,
      }).success,
    ).toBe(false);
  });
});

describe("templates data — own + public system reads, scoped mutations", () => {
  it("listTemplates returns own OR system, excluding deleted", async () => {
    template.findMany.mockResolvedValue([]);
    await data.listTemplates("user_1");
    expect(template.findMany.mock.calls[0][0].where).toEqual({
      deletedAt: null,
      OR: [{ userId: "user_1" }, { isSystem: true }],
    });
  });

  it("updateTemplate is scoped to the caller's own rows (not system)", async () => {
    template.updateMany.mockResolvedValue({ count: 0 });
    await data.updateTemplate("user_1", "t_1", { name: "x" });
    expect(template.updateMany.mock.calls[0][0].where).toEqual({
      id: "t_1",
      userId: "user_1",
      deletedAt: null,
    });
  });

  it("createTemplate marks the row non-system and owned", async () => {
    template.create.mockResolvedValue({ id: "t" });
    await data.createTemplate("user_1", {
      name: "A",
      category: "script",
      body: "b",
    });
    expect(template.create).toHaveBeenCalledWith({
      data: {
        name: "A",
        category: "script",
        body: "b",
        userId: "user_1",
        isSystem: false,
      },
    });
  });
});

describe("templates actions — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    const result = await createTemplateAction({
      name: "A",
      category: "script",
      body: "b",
    });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(template.create).not.toHaveBeenCalled();
  });
});
