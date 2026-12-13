import { prisma } from "@/lib/db/client";
import type {
  AddMessageInput,
  CreateConversationInput,
  ListConversationsInput,
  ListMessagesInput,
  UpdateConversationInput,
} from "./types";

// Conversations are scoped by userId AND deletedAt: null. Messages have no userId
// of their own — ownership is the parent conversation's, so every message op
// verifies the caller owns a non-deleted conversation first (Rule 6, Rule 0).
const CONV_LIMIT = 50;
const MSG_LIMIT = 100;

export function listConversations(
  userId: string,
  opts: ListConversationsInput = {},
) {
  return prisma.conversation.findMany({
    where: { userId, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? CONV_LIMIT,
  });
}

export function getConversation(userId: string, id: string) {
  return prisma.conversation.findFirst({
    where: { id, userId, deletedAt: null },
  });
}

export function createConversation(
  userId: string,
  input: CreateConversationInput,
) {
  return prisma.conversation.create({ data: { ...input, userId } });
}

export async function updateConversation(
  userId: string,
  id: string,
  input: UpdateConversationInput,
) {
  const result = await prisma.conversation.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getConversation(userId, id);
}

export async function softDeleteConversation(userId: string, id: string) {
  const result = await prisma.conversation.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}

async function ownsConversation(userId: string, conversationId: string) {
  const count = await prisma.conversation.count({
    where: { id: conversationId, userId, deletedAt: null },
  });
  return count > 0;
}

export async function addMessage(
  userId: string,
  conversationId: string,
  input: AddMessageInput,
) {
  if (!(await ownsConversation(userId, conversationId))) return null;
  return prisma.message.create({ data: { conversationId, ...input } });
}

export async function listMessages(
  userId: string,
  conversationId: string,
  opts: ListMessagesInput = {},
) {
  if (!(await ownsConversation(userId, conversationId))) return null;
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: opts.limit ?? MSG_LIMIT,
  });
}

// Last `n` messages, oldest first — the context window sent to the AI provider.
export async function recentMessages(
  userId: string,
  conversationId: string,
  n: number,
) {
  if (!(await ownsConversation(userId, conversationId))) return null;
  const rows = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: n,
  });
  return rows.reverse();
}
