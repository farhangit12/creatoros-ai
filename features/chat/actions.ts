"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import {
  addMessageSchema,
  createConversationSchema,
  listConversationsSchema,
  listMessagesSchema,
  updateConversationSchema,
} from "./types";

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
