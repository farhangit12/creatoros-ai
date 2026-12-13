// Public entry for the thumbnails (Thumbnail Studio) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createThumbnailAction,
  listThumbnailsAction,
  getThumbnailAction,
  updateThumbnailAction,
  deleteThumbnailAction,
} from "./actions";

export {
  createThumbnailSchema,
  updateThumbnailSchema,
  listThumbnailsSchema,
  type CreateThumbnailInput,
  type UpdateThumbnailInput,
  type ListThumbnailsInput,
} from "./types";
