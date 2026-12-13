// Public entry for the video (Video Studio) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createVideoAction,
  listVideosAction,
  getVideoAction,
  deleteVideoAction,
} from "./actions";

export {
  createVideoSchema,
  listVideosSchema,
  type CreateVideoInput,
  type ListVideosInput,
} from "./types";
