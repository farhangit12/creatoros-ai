// Public entry for the notifications feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  listNotificationsAction,
  unreadCountAction,
  markNotificationReadAction,
  markAllNotificationsReadAction,
  deleteNotificationAction,
} from "./actions";

// Server-side raiser for other features (e.g. automation, generation jobs).
export { createNotification } from "./data";

export {
  notificationTypeSchema,
  createNotificationSchema,
  listNotificationsSchema,
  type CreateNotificationInput,
  type ListNotificationsInput,
} from "./types";
