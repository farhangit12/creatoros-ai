import { describe, expect, it, vi, beforeEach } from "vitest";

const { creditUsage, getSession } = vi.hoisted(() => ({
  creditUsage: { upsert: vi.fn(), updateMany: vi.fn() },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { creditUsage } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import * as data from "./data";
import * as actions from "./actions";

beforeEach(() => {
  creditUsage.upsert.mockReset();
  creditUsage.updateMany.mockReset();
  getSession.mockReset();
});

describe("credits data — ownership + metering (Rule 6/11/26)", () => {
  it("getCreditUsage upserts the caller's own row", async () => {
    creditUsage.upsert.mockResolvedValue({ userId: "user_1" });
    await data.getCreditUsage("user_1");
    expect(creditUsage.upsert).toHaveBeenCalledWith({
      where: { userId: "user_1" },
      update: {},
      create: { userId: "user_1" },
    });
  });

  it("consumeCredits spends with an optimistic lock on `used`", async () => {
    creditUsage.upsert.mockResolvedValue({ used: 100, total: 5000 });
    creditUsage.updateMany.mockResolvedValue({ count: 1 });
    expect(await data.consumeCredits("user_1", 10)).toBe(true);
    expect(creditUsage.updateMany).toHaveBeenCalledWith({
      where: { userId: "user_1", used: 100 },
      data: { used: { increment: 10 } },
    });
  });

  it("consumeCredits refuses to overspend and does not write", async () => {
    creditUsage.upsert.mockResolvedValue({ used: 4995, total: 5000 });
    expect(await data.consumeCredits("user_1", 10)).toBe(false);
    expect(creditUsage.updateMany).not.toHaveBeenCalled();
  });

  it("consumeCredits fails when a concurrent request changed `used`", async () => {
    creditUsage.upsert.mockResolvedValue({ used: 100, total: 5000 });
    creditUsage.updateMany.mockResolvedValue({ count: 0 });
    expect(await data.consumeCredits("user_1", 10)).toBe(false);
  });

  it("refundCredits floors at zero", async () => {
    creditUsage.upsert.mockResolvedValue({ used: 3, total: 5000 });
    creditUsage.updateMany.mockResolvedValue({ count: 1 });
    await data.refundCredits("user_1", 10);
    expect(creditUsage.updateMany.mock.calls[0][0].data).toEqual({ used: 0 });
  });
});

describe("credits actions", () => {
  it("exposes no client action that can change usage", () => {
    expect(Object.keys(actions)).toEqual(["getCreditUsageAction"]);
  });

  it("getCreditUsageAction refuses with no session (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    expect(await actions.getCreditUsageAction()).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(creditUsage.upsert).not.toHaveBeenCalled();
  });
});
