import { describe, expect, it, vi, beforeEach } from "vitest";

const { db, getSession } = vi.hoisted(() => {
  const count = () => vi.fn().mockResolvedValue(0);
  return {
    db: {
      project: { count: count() },
      script: { count: count() },
      thumbnail: { count: count() },
      contentItem: { count: count() },
      conversation: { count: count() },
      memoryItem: { count: count() },
      file: { count: count() },
      imageAsset: { count: count() },
      videoAsset: { count: count() },
      workflow: { count: count() },
      notification: { count: count() },
      creditUsage: { findUnique: vi.fn(), upsert: vi.fn() },
    },
    getSession: vi.fn(),
  };
});

vi.mock("@/lib/db/client", () => ({ prisma: db }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { getDashboardSummary } from "./data";
import { getDashboardSummaryAction } from "./actions";

beforeEach(() => {
  getSession.mockReset();
  db.creditUsage.findUnique.mockReset();
  db.creditUsage.upsert.mockReset();
  for (const [name, model] of Object.entries(db)) {
    if (name !== "creditUsage") (model as { count: ReturnType<typeof vi.fn> }).count.mockClear();
  }
});

describe("dashboard data — scoped + read-only", () => {
  it("scopes every count by userId (+ deletedAt where soft-deletable)", async () => {
    db.creditUsage.findUnique.mockResolvedValue(null);
    await getDashboardSummary("user_1");

    for (const name of [
      "project", "script", "thumbnail", "contentItem", "conversation",
      "memoryItem", "file", "imageAsset", "videoAsset", "workflow",
    ] as const) {
      expect(db[name].count).toHaveBeenCalledWith({
        where: { userId: "user_1", deletedAt: null },
      });
    }
    expect(db.notification.count).toHaveBeenCalledWith({
      where: { userId: "user_1", read: false },
    });
    expect(db.creditUsage.findUnique.mock.calls[0][0].where).toEqual({
      userId: "user_1",
    });
  });

  it("never writes (no upsert) and falls back to default credits", async () => {
    db.creditUsage.findUnique.mockResolvedValue(null);
    const summary = await getDashboardSummary("user_1");
    expect(db.creditUsage.upsert).not.toHaveBeenCalled();
    expect(summary.credits).toEqual({ used: 0, total: 5000, plan: "Free" });
  });
});

describe("dashboard action — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    expect(await getDashboardSummaryAction()).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(db.project.count).not.toHaveBeenCalled();
  });
});
