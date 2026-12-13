import { prisma } from "@/lib/db/client";

// Every query is filtered by userId in the store query (Rule 27) + deletedAt: null.
// Candidate set is bounded (newest first) so a brute-force cosine scan stays cheap.
const MAX_CANDIDATES = 2000;

export function insertChunks(
  userId: string,
  sourceType: string,
  sourceId: string,
  title: string | null,
  contents: string[],
  vectors: number[][],
) {
  return prisma.documentChunk.createMany({
    data: contents.map((content, i) => ({
      userId,
      sourceType,
      sourceId,
      title,
      content,
      embedding: vectors[i],
    })),
  });
}

export function listCandidates(userId: string) {
  return prisma.documentChunk.findMany({
    where: { userId, deletedAt: null },
    select: { id: true, sourceId: true, sourceType: true, title: true, content: true, embedding: true },
    orderBy: { createdAt: "desc" },
    take: MAX_CANDIDATES,
  });
}

export async function softDeleteSource(userId: string, sourceId: string) {
  const result = await prisma.documentChunk.updateMany({
    where: { userId, sourceId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  return result.count;
}

export function listDocuments(userId: string) {
  return prisma.documentChunk.findMany({
    where: { userId, sourceType: "document", deletedAt: null },
    distinct: ["sourceId"],
    select: { sourceId: true, title: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
