// Public entry for the chat (AI Chat) feature (Rule 2). Replies come from the
// AI provider interface (currently the mock fake — Rule 24).
export type { ActionResult } from "@/lib/action";

export {
  createConversationAction,
  listConversationsAction,
  getConversationAction,
  updateConversationAction,
  deleteConversationAction,
  addMessageAction,
  listMessagesAction,
  sendMessageAction,
} from "./actions";

export {
  messageRoleSchema,
  createConversationSchema,
  updateConversationSchema,
  addMessageSchema,
  listConversationsSchema,
  listMessagesSchema,
  sendMessageSchema,
  type MessageRole,
  type CreateConversationInput,
  type UpdateConversationInput,
  type AddMessageInput,
  type ListConversationsInput,
  type ListMessagesInput,
  type SendMessageInput,
} from "./types";
