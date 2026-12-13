import { describe, expect, it, vi, beforeEach } from "vitest";

const { analyticsRecord, getSession } = vi.hoisted(() => ({
  analyticsRecord: {
    create: vi.fn(),
    findMany: vi.fn(),
    groupBy: vi.fn(),
  },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { analyticsRecord } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { recordMetricSchema, summarySchema } from "./types";
import * as data from "./data";
import {
  recordMetricAction,
  queryMetricsAction,
  metricsSummaryAction,
} from "./actions";

beforeEach(() => {
  for (const fn of Object.values(analyticsRecord)) fn.mockReset();
  getSession.mockReset();
});

describe("analytics validation (Rule 7)", () => {
  it("rejects negative/float values, bad platform, unknown fields", () => {
    const base = { metric: "views", value: 10, date: "2026-01-01" };
    expect(recordMetricSchema.safeParse(base).success).toBe(true);
    expect(recordMetricSchema.safeParse({ ...base, value: -1 }).success).toBe(false);
    expect(recordMetricSchema.safeParse({ ...base, value: 1.5 }).success).toBe(false);
    expect(recordMetricSchema.safeParse({ ...base, platform: "myspace" }).success).toBe(false);
    expect(recordMetricSchema.safeParse({ ...base, userId: "x" }).success).toBe(false);
  });

  it("summary requires a window with from <= to", () => {
    expect(summarySchema.safeParse({ from: "2026-02-01", to: "2026-01-01" }).success).toBe(false);
    expect(summarySchema.safeParse({ from: "2026-01-01" }).success).toBe(false);
    expect(summarySchema.safeParse({ from: "2026-01-01", to: "2026-02-01" }).success).toBe(true);
  });
});

describe("analytics data — scoped (Rule 6)", () => {
  it("query scopes by userId and bounds the result", async () => {
    analyticsRecord.findMany.mockResolvedValue([]);
    await data.queryMetrics("user_1", { metric: "views" });
    const arg = analyticsRecord.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ userId: "user_1", metric: "views" });
    expect(arg.take).toBe(100);
  });

  it("summarize groups by metric for the caller only and flattens sums", async () => {
    analyticsRecord.groupBy.mockResolvedValue([
      { metric: "views", _sum: { value: 30 } },
      { metric: "likes", _sum: { value: null } },
    ]);
    const from = new Date("2026-01-01");
    const to = new Date("2026-02-01");
    const result = await data.summarize("user_1", { from, to });
    expect(analyticsRecord.groupBy.mock.calls[0][0].where).toEqual({
      userId: "user_1",
      date: { gte: from, lte: to },
    });
    expect(result).toEqual([
      { metric: "views", total: 30 },
      { metric: "likes", total: 0 },
    ]);
  });
});

describe("analytics actions — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    const unauthorized = { ok: false, error: "Unauthorized" };
    expect(
      await recordMetricAction({ metric: "v", value: 1, date: "2026-01-01" }),
    ).toEqual(unauthorized);
    expect(await queryMetricsAction()).toEqual(unauthorized);
    expect(
      await metricsSummaryAction({ from: "2026-01-01", to: "2026-02-01" }),
    ).toEqual(unauthorized);
    expect(analyticsRecord.create).not.toHaveBeenCalled();
  });
});
