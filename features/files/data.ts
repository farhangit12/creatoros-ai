import { prisma } from "@/lib/db/client";
import type {
  CreateFileInput,
  CreateFolderInput,
  ListFilesInput,
  ListFoldersInput,
  UpdateFileInput,
  UpdateFolderInput,
} from "./types";

// Scoped by userId AND deletedAt: null (Rule 6 + soft delete, Rule 0).
const DEFAULT_LIMIT = 50;

// --- Folders ---

export function listFolders(userId: string, opts: ListFoldersInput = {}) {
  return prisma.folder.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(opts.parentId ? { parentId: opts.parentId } : {}),
    },
    orderBy: { name: "asc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getFolder(userId: string, id: string) {
  return prisma.folder.findFirst({ where: { id, userId, deletedAt: null } });
}

export async function userOwnsFolder(userId: string, folderId: string) {
  const count = await prisma.folder.count({
    where: { id: folderId, userId, deletedAt: null },
  });
  return count > 0;
}

export function createFolder(userId: string, input: CreateFolderInput) {
  return prisma.folder.create({ data: { ...input, userId } });
}

export async function updateFolder(
  userId: string,
  id: string,
  input: UpdateFolderInput,
) {
  const result = await prisma.folder.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getFolder(userId, id);
}

export async function softDeleteFolder(userId: string, id: string) {
  const result = await prisma.folder.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}

// --- Files ---

export function listFiles(userId: string, opts: ListFilesInput = {}) {
  return prisma.file.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(opts.folderId ? { folderId: opts.folderId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getFile(userId: string, id: string) {
  return prisma.file.findFirst({ where: { id, userId, deletedAt: null } });
}

export function createFile(userId: string, input: CreateFileInput) {
  return prisma.file.create({ data: { ...input, userId } });
}

export async function updateFile(
  userId: string,
  id: string,
  input: UpdateFileInput,
) {
  const result = await prisma.file.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getFile(userId, id);
}

export async function softDeleteFile(userId: string, id: string) {
  const result = await prisma.file.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}
