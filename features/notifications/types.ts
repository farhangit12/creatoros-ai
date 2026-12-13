import { z } from "zod";

export const notificationTypeSchema = z.enum([
  "info",
  "success",
  "warning",
  "error",
  "system",
]);

// Server-side input: other features raise notifications through this slice's
// createNotification() — never exposed as a client action (a user can't mint
// their own notifications).
export const createNotificationSchema = z
  .object({
    type: notificationTypeSchema.optional(),
    title: z.string().trim().min(1).max(200),
    body: z.string().trim().max(1000).optional(),
  })
  .strict();
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;

export const listNotificationsSchema = z
  .object({
    read: z.boolean().optional(),
    limit: z.number().int().min(1).max(100).optional(),
    cursor: z.string().min(1).max(100).optional(),
  })
  .strict();
export type ListNotificationsInput = z.infer<typeof listNotificationsSchema>;
