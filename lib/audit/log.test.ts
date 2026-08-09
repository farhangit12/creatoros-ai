import { describe, expect, it, vi, beforeEach } from "vitest";

const auditLogCreate = vi.fn();

vi.mock("@/lib/db/client", () => ({
  prisma: {
    auditLog: {
      create: (...args: unknown[]) => auditLogCreate(...args),
    },
  },
}));

import { logAuditEvent } from "./log";

describe("logAuditEvent", () => {
  beforeEach(() => {
    auditLogCreate.mockReset();
  });

  it("writes an audit log row with the given event and userId", async () => {
    await logAuditEvent({ userId: "user_1", event: "user.login" });

    expect(auditLogCreate).toHaveBeenCalledWith({
      data: {
        userId: "user_1",
        event: "user.login",
        metadata: undefined,
        ipAddress: null,
        userAgent: null,
      },
    });
  });

  it("defaults userId to null when not provided (e.g. failed lookups)", async () => {
    await logAuditEvent({ event: "user.signup" });

    expect(auditLogCreate).toHaveBeenCalledWith({
      data: {
        userId: null,
        event: "user.signup",
        metadata: undefined,
        ipAddress: null,
        userAgent: null,
      },
    });
  });

  it("passes through metadata, ipAddress, and userAgent when provided", async () => {
    await logAuditEvent({
      userId: "user_1",
      event: "user.logout",
      metadata: { reason: "manual" },
      ipAddress: "127.0.0.1",
      userAgent: "vitest",
    });

    expect(auditLogCreate).toHaveBeenCalledWith({
      data: {
        userId: "user_1",
        event: "user.logout",
        metadata: { reason: "manual" },
        ipAddress: "127.0.0.1",
        userAgent: "vitest",
      },
    });
  });
});
