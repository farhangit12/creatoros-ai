import { describe, expect, it, vi, beforeEach } from "vitest";

const { conversation, message, getSession } = vi.hoisted(() => ({
  conversation: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
    count: vi.fn(),
  },
  message: { findMany: vi.fn(), create: vi.fn() },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { conversation, message } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { addMessageSchema, createConversationSchema } from "./types";
import * as data from "./data";
import { addMessageAction } from "./actions";

beforeEach(() => {
  for (const fn of Object.values(conversation)) fn.mockReset();
  for (const fn of Object.values(message)) fn.mockReset();
  getSession.mockReset();
});

describe("chat validation (Rule 7)", () => {
  it("rejects an invalid message role and empty content", () => {
    expect(addMessageSchema.safeParse({ role: "robot", content: "hi" }).success).toBe(
      false,
    );
    expect(addMessageSchema.safeParse({ role: "user", content: "" }).success).toBe(
      false,
    );
  });

  it("rejects unknown conversation fields", () => {
    expect(
      createConversationSchema.safeParse({ title: "A", evil: 1 }).success,
    ).toBe(false);
  });
});

describe("chat data — message ownership via conversation (Rule 6)", () => {
  it("getConversation scopes by id AND userId, excluding deleted", async () => {
    conversation.findFirst.mockResolvedValue(null);
    await data.getConversation("user_1", "c_1");
    expect(conversation.findFirst).toHaveBeenCalledWith({
      where: { id: "c_1", userId: "user_1", deletedAt: null },
    });
  });

  it("addMessage refuses when the caller does not own the conversation", async () => {
    conversation.count.mockResolvedValue(0);
    const result = await data.addMessage("user_1", "c_other", {
      role: "user",
      content: "hi",
    });
    expect(result).toBeNull();
    expect(message.create).not.toHaveBeenCalled();
  });

  it("addMessage writes when the caller owns the conversation", async () => {
    conversation.count.mockResolvedValue(1);
    message.create.mockResolvedValue({ id: "m_1" });
    const result = await data.addMessage("user_1", "c_mine", {
      role: "user",
      content: "hi",
    });
    expect(result).toEqual({ id: "m_1" });
    expect(message.create).toHaveBeenCalledWith({
      data: { conversationId: "c_mine", role: "user", content: "hi" },
    });
  });
});

describe("chat actions — deny by default (Rule 8)", () => {
  it("refuses addMessage with no session", async () => {
    getSession.mockResolvedValue(null);
    const result = await addMessageAction("c_1", { role: "user", content: "hi" });
    expect(result).toEqual({ ok: false, error: "Unauthorized" });
    expect(conversation.count).not.toHaveBeenCalled();
  });
});

describe("chat — message cursor pagination (ownership first)", () => {
  it("returns null without querying messages when the conversation isn't the caller's", async () => {
    conversation.count.mockResolvedValue(0);
    expect(await data.listMessages("intruder", "c1", { limit: 10 })).toBeNull();
    expect(message.findMany).not.toHaveBeenCalled();
  });

  it("pages oldest-first with a stable id tiebreak", async () => {
    conversation.count.mockResolvedValue(1);
    message.findMany.mockResolvedValue([{ id: "a" }, { id: "b" }, { id: "c" }]);
    const page = await data.listMessages("user_1", "c1", { limit: 2, cursor: "z" });
    const arg = message.findMany.mock.calls[0][0];
    expect(arg.orderBy).toEqual([{ createdAt: "asc" }, { id: "asc" }]);
    expect(arg).toMatchObject({ take: 3, cursor: { id: "z" }, skip: 1 });
    expect(page).toEqual({ items: [{ id: "a" }, { id: "b" }], nextCursor: "b" });
  });
});
