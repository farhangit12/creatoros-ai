// Public entry for the content (Content Planner) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createContentAction,
  listContentAction,
  getContentAction,
  updateContentAction,
  deleteContentAction,
} from "./actions";

export {
  platformSchema,
  contentStatusSchema,
  createContentSchema,
  updateContentSchema,
  listContentSchema,
  type Platform,
  type ContentStatus,
  type CreateContentInput,
  type UpdateContentInput,
  type ListContentInput,
} from "./types";
