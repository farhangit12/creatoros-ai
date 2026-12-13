import { prisma } from "@/lib/db/client";
import type {
  CreateTemplateInput,
  ListTemplatesInput,
  UpdateTemplateInput,
} from "./types";

// Reads return the caller's own templates AND public system templates
// (userId null, isSystem true) — a deliberate public-read exception to Rule 6.
// Mutations are scoped to the caller's own rows (the userId filter excludes
// system templates, so no one can edit or delete them via these paths).
const DEFAULT_LIMIT = 50;

export function listTemplates(userId: string, opts: ListTemplatesInput = {}) {
  return prisma.template.findMany({
    where: {
      deletedAt: null,
      OR: [{ userId }, { isSystem: true }],
      ...(opts.category ? { category: opts.category } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export function getTemplate(userId: string, id: string) {
  return prisma.template.findFirst({
    where: { id, deletedAt: null, OR: [{ userId }, { isSystem: true }] },
  });
}

export function createTemplate(userId: string, input: CreateTemplateInput) {
  return prisma.template.create({ data: { ...input, userId, isSystem: false } });
}

export async function updateTemplate(
  userId: string,
  id: string,
  input: UpdateTemplateInput,
) {
  const result = await prisma.template.updateMany({
    where: { id, userId, deletedAt: null },
    data: input,
  });
  if (result.count === 0) return null;
  return getTemplate(userId, id);
}

export async function softDeleteTemplate(userId: string, id: string) {
  const result = await prisma.template.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count > 0;
}
