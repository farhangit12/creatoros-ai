import { cosineSimilarity, topK } from "@/lib/ds/top-k";
import { LruCache } from "@/lib/ds/lru-cache";
import type { Embedder } from "./embeddings";

// Caches model answers per user and reuses one when a new prompt is close enough
// in embedding space — saves cost/latency on repeated questions. Scoped by
// userId: a user can never receive another user's cached answer (Rule 17).
// shortcut: per-instance memory, linear scan over <= maxPerUser entries.
export class SemanticCache {
  private perUser: LruCache<{ vec: number[]; answer: string }[]>;

  constructor(
    private embedder: Embedder,
    private threshold = 0.95,
    private maxPerUser = 50,
    ttlMs = 60 * 60_000,
  ) {
    this.perUser = new LruCache(2000, ttlMs);
  }

  async get(userId: string, prompt: string): Promise<string | null> {
    const entries = this.perUser.get(userId);
    if (!entries?.length) return null;
    const [vec] = await this.embedder.embed([prompt]);
    const [best] = topK(entries, 1, (e) => cosineSimilarity(e.vec, vec));
    return best && cosineSimilarity(best.vec, vec) >= this.threshold ? best.answer : null;
  }

  async set(userId: string, prompt: string, answer: string): Promise<void> {
    const [vec] = await this.embedder.embed([prompt]);
    const entries = [...(this.perUser.get(userId) ?? []), { vec, answer }].slice(-this.maxPerUser);
    this.perUser.set(userId, entries);
  }
}
