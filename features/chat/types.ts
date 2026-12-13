import { z } from "zod";

export const messageRoleSchema = z.enum(["user", "assistant", "system"]);
export type MessageRole = z.infer<typeof messageRoleSchema>;

export const createConversationSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    model: z.string().trim().min(1).max(50).optional(),
  })
  .strict();
export type CreateConversationInput = z.infer<typeof createConversationSchema>;

export const updateConversationSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    model: z.string().trim().min(1).max(50).optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateConversationInput = z.infer<typeof updateConversationSchema>;

export const addMessageSchema = z
  .object({
    role: messageRoleSchema,
    content: z.string().trim().min(1).max(10000),
  })
  .strict();
export type AddMessageInput = z.infer<typeof addMessageSchema>;

export const listConversationsSchema = z
  .object({ limit: z.number().int().min(1).max(100).optional() })
  .strict();
export type ListConversationsInput = z.infer<typeof listConversationsSchema>;

export const listMessagesSchema = z
  .object({ limit: z.number().int().min(1).max(200).optional() })
  .strict();
export type ListMessagesInput = z.infer<typeof listMessagesSchema>;
