import { chunkText } from "@/lib/ai/chunker";
import { getEmbedder } from "@/lib/ai/embeddings";
import * as data from "./data";
import { rankChunks } from "./rank";

const MAX_CHUNKS_PER_SOURCE = 200;

// Server-side building blocks. Other features (chat, memory) use these through
// the slice's index.ts — never as client actions.

// (Re)indexes one source: old chunks are soft-deleted first so edits don't leave stale text.
export async function indexSource(
  userId: string,
  sourceType: "document" | "memory",
  sourceId: string,
  title: string | null,
  text: string,
) {
  const chunks = chunkText(text).slice(0, MAX_CHUNKS_PER_SOURCE);
  const vectors = chunks.length ? await getEmbedder().embed(chunks) : [];
  await data.softDeleteSource(userId, sourceId);
  if (chunks.length) await data.insertChunks(userId, sourceType, sourceId, title, chunks, vectors);
  return chunks.length;
}

export const removeSource = (userId: string, sourceId: string) =>
  data.softDeleteSource(userId, sourceId);

export async function retrieve(userId: string, query: string, k = 4) {
  const [qvec] = await getEmbedder().embed([query]);
  const candidates = await data.listCandidates(userId);
  return rankChunks(candidates, qvec, k).map(({ chunk, score }) => ({
    sourceId: chunk.sourceId,
    sourceType: chunk.sourceType,
    title: chunk.title,
    content: chunk.content,
    score,
  }));
}
