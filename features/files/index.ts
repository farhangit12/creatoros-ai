// Public entry for the files (Files) feature (Rule 2). File rows are metadata;
// the binary upload path is a gated object-storage concern.
export type { ActionResult } from "@/lib/action";

export {
  createFolderAction,
  listFoldersAction,
  getFolderAction,
  updateFolderAction,
  deleteFolderAction,
  createFileAction,
  listFilesAction,
  getFileAction,
  updateFileAction,
  deleteFileAction,
} from "./actions";

export { userOwnsFolder } from "./data";

export {
  createFolderSchema,
  updateFolderSchema,
  listFoldersSchema,
  createFileSchema,
  updateFileSchema,
  listFilesSchema,
  type CreateFolderInput,
  type UpdateFolderInput,
  type ListFoldersInput,
  type CreateFileInput,
  type UpdateFileInput,
  type ListFilesInput,
} from "./types";
