import { describe, expect, it, vi, beforeEach } from "vitest";

const { conversation, message, getSession, credits } = vi.hoisted(() => ({
  conversation: { count: vi.fn() },
  message: { findMany: vi.fn(), create: vi.fn() },
  getSession: vi.fn(),
  credits: { consumeCredits: vi.fn(), refundCredits: vi.fn() },
}));

vi.mock("@/lib/db/client", () => ({ prisma: { conversation, message } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));
vi.mock("@/features/credits", () => credits);

import { fakeAiProvider } from "@/lib/ai/provider";
import { sendMessageSchema } from "./types";
import { sendMessageAction } from "./actions";

beforeEach(() => {
  conversation.count.mockReset();
  message.findMany.mockReset();
  message.create.mockReset();
  getSession.mockReset();
  credits.consumeCredits.mockReset();
  credits.refundCredits.mockReset();
  vi.restoreAllMocks();
});

describe("sendMessage validation (Rule 7)", () => {
  it("accepts only content — role cannot be client-supplied", () => {
    expect(sendMessageSchema.safeParse({ content: "hi" }).success).toBe(true);
    expect(sendMessageSchema.safeParse({ content: "hi", role: "system" }).success).toBe(false);
    expect(sendMessageSchema.safeParse({ content: "" }).success).toBe(false);
  });
});

describe("sendMessageAction", () => {
  it("denies by default (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    expect(await sendMessageAction("c_1", { content: "hi" })).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(message.create).not.toHaveBeenCalled();
  });

  it("returns Not found and charges nothing for another user's conversation", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    conversation.count.mockResolvedValue(0);
    expect(await sendMessageAction("c_other", { content: "hi" })).toEqual({
      ok: false,
      error: "Not found",
    });
    expect(credits.consumeCredits).not.toHaveBeenCalled();
    expect(message.create).not.toHaveBeenCalled();
  });

  it("stores the user turn then a MOCK assistant reply, metering one credit charge", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    conversation.count.mockResolvedValue(1);
    credits.consumeCredits.mockResolvedValue(true);
    message.findMany.mockResolvedValue([{ role: "user", content: "hi" }]);
    message.create.mockImplementation(({ data }) => Promise.resolve({ id: "m", ...data }));

    const result = await sendMessageAction("c_1", { content: "hi" });

    expect(message.create.mock.calls[0][0].data).toMatchObject({ role: "user", content: "hi" });
    expect(result.ok && result.data.role).toBe("assistant");
    expect(result.ok && result.data.content).toContain("MOCK");
    expect(credits.consumeCredits).toHaveBeenCalledTimes(1);
    expect(credits.refundCredits).not.toHaveBeenCalled();
  });

  it("does not call the provider when credits are insufficient", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    conversation.count.mockResolvedValue(1);
    credits.consumeCredits.mockResolvedValue(false);
    message.create.mockResolvedValue({ id: "m" });
    const spy = vi.spyOn(fakeAiProvider, "generateText");
    expect(await sendMessageAction("c_1", { content: "hi" })).toEqual({
      ok: false,
      error: "Insufficient credits",
    });
    expect(spy).not.toHaveBeenCalled();
  });

  it("refunds when the provider fails", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    conversation.count.mockResolvedValue(1);
    credits.consumeCredits.mockResolvedValue(true);
    message.findMany.mockResolvedValue([]);
    message.create.mockResolvedValue({ id: "m" });
    vi.spyOn(fakeAiProvider, "generateText").mockRejectedValue(new Error("boom"));
    expect(await sendMessageAction("c_1", { content: "hi" })).toEqual({
      ok: false,
      error: "Generation failed",
    });
    expect(credits.refundCredits).toHaveBeenCalledTimes(1);
  });
});
