// Public entry for the chat (AI Chat) feature (Rule 2). Storage only — the AI
// generation layer is added later, behind a provider interface (Rule 24).
export type { ActionResult } from "@/lib/action";

export {
  createConversationAction,
  listConversationsAction,
  getConversationAction,
  updateConversationAction,
  deleteConversationAction,
  addMessageAction,
  listMessagesAction,
} from "./actions";

export {
  messageRoleSchema,
  createConversationSchema,
  updateConversationSchema,
  addMessageSchema,
  listConversationsSchema,
  listMessagesSchema,
  type MessageRole,
  type CreateConversationInput,
  type UpdateConversationInput,
  type AddMessageInput,
  type ListConversationsInput,
  type ListMessagesInput,
} from "./types";
