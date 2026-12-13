import { describe, expect, it, vi, beforeEach } from "vitest";

const { notification, getSession } = vi.hoisted(() => ({
  notification: {
    findMany: vi.fn(),
    create: vi.fn(),
    count: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { notification } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import * as data from "./data";
import {
  listNotificationsAction,
  markNotificationReadAction,
  deleteNotificationAction,
} from "./actions";

beforeEach(() => {
  for (const fn of Object.values(notification)) fn.mockReset();
  getSession.mockReset();
});

describe("notifications data — scoped to owner (Rule 6)", () => {
  it("list scopes by userId", async () => {
    notification.findMany.mockResolvedValue([]);
    await data.listNotifications("user_1", { read: false });
    expect(notification.findMany.mock.calls[0][0].where).toEqual({
      userId: "user_1",
      read: false,
    });
  });

  it("markRead targets id + userId", async () => {
    notification.updateMany.mockResolvedValue({ count: 1 });
    await data.markRead("user_1", "n_1");
    expect(notification.updateMany.mock.calls[0][0].where).toEqual({
      id: "n_1",
      userId: "user_1",
    });
  });

  it("delete uses a narrow id + userId WHERE (Rule 0)", async () => {
    notification.deleteMany.mockResolvedValue({ count: 1 });
    await data.deleteNotification("user_1", "n_1");
    expect(notification.deleteMany.mock.calls[0][0].where).toEqual({
      id: "n_1",
      userId: "user_1",
    });
  });
});

describe("notifications actions — deny by default (Rule 8)", () => {
  it("list refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    expect(await listNotificationsAction()).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(notification.findMany).not.toHaveBeenCalled();
  });

  it("markRead refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    expect(await markNotificationReadAction("n_1")).toEqual({
      ok: false,
      error: "Unauthorized",
    });
  });

  it("delete refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    expect(await deleteNotificationAction("n_1")).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(notification.deleteMany).not.toHaveBeenCalled();
  });
});
