"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import {
  createFileSchema,
  createFolderSchema,
  listFilesSchema,
  listFoldersSchema,
  updateFileSchema,
  updateFolderSchema,
} from "./types";

// --- Folders ---

export async function createFolderAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createFolder>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createFolderSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (parsed.data.parentId && !(await data.userOwnsFolder(userId, parsed.data.parentId))) {
    return fail("Invalid folder");
  }

  return ok(await data.createFolder(userId, parsed.data));
}

export async function listFoldersAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listFolders>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listFoldersSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listFolders(userId, parsed.data));
}

export async function getFolderAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getFolder>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const folder = await data.getFolder(userId, id);
  if (!folder) return fail("Not found");
  return ok(folder);
}

export async function updateFolderAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateFolder>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateFolderSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (
    typeof parsed.data.parentId === "string" &&
    !(await data.userOwnsFolder(userId, parsed.data.parentId))
  ) {
    return fail("Invalid folder");
  }

  const folder = await data.updateFolder(userId, id, parsed.data);
  if (!folder) return fail("Not found");
  return ok(folder);
}

export async function deleteFolderAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteFolder(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}

// --- Files (metadata; binary upload is a gated storage-provider concern) ---

export async function createFileAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createFile>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createFileSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (parsed.data.folderId && !(await data.userOwnsFolder(userId, parsed.data.folderId))) {
    return fail("Invalid folder");
  }

  return ok(await data.createFile(userId, parsed.data));
}

export async function listFilesAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listFiles>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listFilesSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listFiles(userId, parsed.data));
}

export async function getFileAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getFile>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const file = await data.getFile(userId, id);
  if (!file) return fail("Not found");
  return ok(file);
}

export async function updateFileAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateFile>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateFileSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (
    typeof parsed.data.folderId === "string" &&
    !(await data.userOwnsFolder(userId, parsed.data.folderId))
  ) {
    return fail("Invalid folder");
  }

  const file = await data.updateFile(userId, id, parsed.data);
  if (!file) return fail("Not found");
  return ok(file);
}

export async function deleteFileAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteFile(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
