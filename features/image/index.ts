// Public entry for the image (Image Studio) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createImageAction,
  listImagesAction,
  getImageAction,
  deleteImageAction,
} from "./actions";

export {
  createImageSchema,
  listImagesSchema,
  type CreateImageInput,
  type ListImagesInput,
} from "./types";
