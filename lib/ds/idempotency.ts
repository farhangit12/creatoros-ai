import { LruCache } from "./lru-cache";

// Runs `fn` at most once per (userId, key) within the TTL; replays return the
// same result, and concurrent duplicates share one in-flight promise. Stops a
// double-click or client retry from double-spending credits. The key is scoped
// by userId so one user can never replay another's result.
// shortcut: per-instance memory. Move to a DB/Redis table before multi-instance
// deploys; failed runs are not cached so they can be retried.
const done = new LruCache<Promise<unknown>>(5000, 10 * 60_000);

export function runOnce<T>(userId: string, key: string, fn: () => Promise<T>): Promise<T> {
  const id = `${userId}:${key}`;
  const existing = done.get(id) as Promise<T> | undefined;
  if (existing) return existing;
  const p = fn().catch((e) => {
    done.delete(id);
    throw e;
  });
  done.set(id, p);
  return p;
}
