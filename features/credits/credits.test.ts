import { describe, expect, it, vi, beforeEach } from "vitest";

const { creditUsage, getSession } = vi.hoisted(() => ({
  creditUsage: { upsert: vi.fn() },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { creditUsage } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { recordUsageSchema } from "./types";
import * as data from "./data";
import { recordUsageAction } from "./actions";

beforeEach(() => {
  creditUsage.upsert.mockReset();
  getSession.mockReset();
});

describe("credits validation (Rule 7)", () => {
  it("rejects zero/negative/unknown-field amounts", () => {
    expect(recordUsageSchema.safeParse({ amount: 0 }).success).toBe(false);
    expect(recordUsageSchema.safeParse({ amount: -5 }).success).toBe(false);
    expect(recordUsageSchema.safeParse({ amount: 1, evil: 1 }).success).toBe(
      false,
    );
  });

  it("accepts a positive integer", () => {
    expect(recordUsageSchema.safeParse({ amount: 10 }).success).toBe(true);
  });
});

describe("credits data — ownership (Rule 6)", () => {
  it("getCreditUsage upserts the caller's own row", async () => {
    creditUsage.upsert.mockResolvedValue({ userId: "user_1" });
    await data.getCreditUsage("user_1");
    expect(creditUsage.upsert).toHaveBeenCalledWith({
      where: { userId: "user_1" },
      update: {},
      create: { userId: "user_1" },
    });
  });

  it("recordUsage increments used for the caller", async () => {
    creditUsage.upsert.mockResolvedValue({ userId: "user_1", used: 10 });
    await data.recordUsage("user_1", 10);
    expect(creditUsage.upsert).toHaveBeenCalledWith({
      where: { userId: "user_1" },
      update: { used: { increment: 10 } },
      create: { userId: "user_1", used: 10 },
    });
  });
});

describe("credits actions — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    const result = await recordUsageAction({ amount: 10 });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(creditUsage.upsert).not.toHaveBeenCalled();
  });
});
