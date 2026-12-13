import { z } from "zod";

const id = z.string().trim().min(1).max(50);
const MAX_FILE_BYTES = 104_857_600; // 100 MB (metadata ceiling; real limit enforced at upload)

export const createFolderSchema = z
  .object({ name: z.string().trim().min(1).max(100), parentId: id.optional() })
  .strict();
export type CreateFolderInput = z.infer<typeof createFolderSchema>;

export const updateFolderSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    parentId: id.nullable().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateFolderInput = z.infer<typeof updateFolderSchema>;

export const listFoldersSchema = z
  .object({
    parentId: id.optional(),
    limit: z.number().int().min(1).max(100).optional(),
    cursor: z.string().min(1).max(100).optional(),
  })
  .strict();
export type ListFoldersInput = z.infer<typeof listFoldersSchema>;

// File rows store metadata only — the binary lives in object storage (blueprint).
// storageKey/url are produced by the (gated) upload flow, not the browser.
export const createFileSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    mimeType: z.string().trim().min(1).max(100),
    size: z.number().int().min(0).max(MAX_FILE_BYTES),
    storageKey: z.string().trim().min(1).max(500),
    url: z.string().url().max(2000).optional(),
    folderId: id.optional(),
  })
  .strict();
export type CreateFileInput = z.infer<typeof createFileSchema>;

export const updateFileSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    folderId: id.nullable().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateFileInput = z.infer<typeof updateFileSchema>;

export const listFilesSchema = z
  .object({
    folderId: id.optional(),
    limit: z.number().int().min(1).max(100).optional(),
    cursor: z.string().min(1).max(100).optional(),
  })
  .strict();
export type ListFilesInput = z.infer<typeof listFilesSchema>;
