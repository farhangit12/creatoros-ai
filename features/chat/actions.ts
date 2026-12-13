"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { consumeCredits, refundCredits } from "@/features/credits";
import { CREDIT_COST, getAiProvider } from "@/lib/ai/provider";
import * as data from "./data";
import {
  addMessageSchema,
  createConversationSchema,
  listConversationsSchema,
  listMessagesSchema,
  sendMessageSchema,
  updateConversationSchema,
} from "./types";

const CONTEXT_MESSAGES = 20; // context window sent to the model
const MAX_REPLY_CHARS = 4000; // per-call output budget (Rule 26)

export async function createConversationAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createConversation>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createConversationSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.createConversation(userId, parsed.data));
}

export async function listConversationsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listConversations>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listConversationsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listConversations(userId, parsed.data));
}

export async function getConversationAction(
  id: string,
): Promise<
  ActionResult<NonNullable<Awaited<ReturnType<typeof data.getConversation>>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const conversation = await data.getConversation(userId, id);
  if (!conversation) return fail("Not found");
  return ok(conversation);
}

export async function updateConversationAction(
  id: string,
  input: unknown,
): Promise<
  ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateConversation>>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateConversationSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const conversation = await data.updateConversation(userId, id, parsed.data);
  if (!conversation) return fail("Not found");
  return ok(conversation);
}

export async function deleteConversationAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteConversation(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}

export async function addMessageAction(
  conversationId: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.addMessage>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = addMessageSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const message = await data.addMessage(userId, conversationId, parsed.data);
  if (!message) return fail("Not found");
  return ok(message);
}

export async function listMessagesAction(
  conversationId: string,
  input: unknown = {},
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.listMessages>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listMessagesSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const messages = await data.listMessages(userId, conversationId, parsed.data);
  if (!messages) return fail("Not found");
  return ok(messages);
}

// Stores the user's message, gets a reply from the AI provider (currently the
// MOCK fake — no real model) and stores it. Credits are spent server-side and
// refunded if the provider fails. Context = last CONTEXT_MESSAGES of this
// user's own conversation only; reply is stored as plain text (Rule 14).
export async function sendMessageAction(
  conversationId: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.addMessage>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const stored = await data.addMessage(userId, conversationId, {
    role: "user",
    content: parsed.data.content,
  });
  if (!stored) return fail("Not found");

  if (!(await consumeCredits(userId, CREDIT_COST.chat))) {
    return fail("Insufficient credits");
  }

  try {
    const context = await data.recentMessages(userId, conversationId, CONTEXT_MESSAGES);
    const { text } = await getAiProvider().generateText({
      messages: (context ?? []).map((m) => ({ role: m.role, content: m.content })),
      maxOutputChars: MAX_REPLY_CHARS,
    });
    const reply = await data.addMessage(userId, conversationId, {
      role: "assistant",
      content: text.slice(0, MAX_REPLY_CHARS) || "(empty reply)",
    });
    if (!reply) throw new Error("conversation vanished");
    return ok(reply);
  } catch {
    await refundCredits(userId, CREDIT_COST.chat);
    return fail("Generation failed");
  }
}
