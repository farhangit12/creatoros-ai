import { describe, expect, it } from "vitest";
import { LruCache } from "./lru-cache";
import { RateLimiter } from "./rate-limit";
import { cosineSimilarity, topK } from "./top-k";
import { pageArgs, toPage } from "./pagination";
import { runOnce } from "./idempotency";

describe("LruCache", () => {
  it("evicts the least-recently-used entry", () => {
    const c = new LruCache<number>(2, 1000);
    c.set("a", 1);
    c.set("b", 2);
    c.get("a"); // a is now most recent
    c.set("c", 3); // evicts b
    expect(c.get("b")).toBeUndefined();
    expect(c.get("a")).toBe(1);
    expect(c.get("c")).toBe(3);
  });

  it("expires entries after the TTL", () => {
    let t = 0;
    const c = new LruCache<number>(5, 100, () => t);
    c.set("a", 1);
    t = 99;
    expect(c.get("a")).toBe(1);
    t = 100;
    expect(c.get("a")).toBeUndefined();
    expect(c.size).toBe(0);
  });
});

describe("RateLimiter (token bucket)", () => {
  it("allows a burst up to capacity, then blocks with a retry hint", () => {
    const r = new RateLimiter(3, 1, () => 0);
    expect([1, 2, 3].map(() => r.take("u").allowed)).toEqual([true, true, true]);
    const blocked = r.take("u");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(1000);
  });

  it("refills over time and isolates keys", () => {
    let t = 0;
    const r = new RateLimiter(1, 1, () => t);
    expect(r.take("a").allowed).toBe(true);
    expect(r.take("a").allowed).toBe(false);
    expect(r.take("b").allowed).toBe(true); // other key unaffected
    t = 1000;
    expect(r.take("a").allowed).toBe(true);
  });
});

describe("topK / cosine", () => {
  it("returns the k highest scores in descending order", () => {
    const data = [5, 1, 9, 3, 7, 2, 8];
    expect(topK(data, 3, (x) => x)).toEqual([9, 8, 7]);
    expect(topK(data, 0, (x) => x)).toEqual([]);
    expect(topK([2, 1], 5, (x) => x)).toEqual([2, 1]);
  });

  it("matches a full sort on random input", () => {
    const data = Array.from({ length: 500 }, (_, i) => (i * 7919) % 1009);
    const expected = [...data].sort((a, b) => b - a).slice(0, 10);
    expect(topK(data, 10, (x) => x)).toEqual(expected);
  });

  it("cosine: identical=1, orthogonal=0, zero vector=0, length mismatch throws", () => {
    expect(cosineSimilarity([1, 2], [1, 2])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0);
    expect(() => cosineSimilarity([1], [1, 2])).toThrow();
  });
});

describe("cursor pagination", () => {
  it("fetches limit+1 and reports the next cursor only when more exist", () => {
    expect(pageArgs(2)).toEqual({ take: 3 });
    expect(pageArgs(2, "x")).toEqual({ take: 3, cursor: { id: "x" }, skip: 1 });
    const rows = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(toPage(rows, 2)).toEqual({ items: [{ id: "a" }, { id: "b" }], nextCursor: "b" });
    expect(toPage(rows.slice(0, 2), 2)).toEqual({ items: rows.slice(0, 2), nextCursor: null });
  });
});

describe("runOnce (idempotency)", () => {
  it("runs once per user+key, even for concurrent duplicates", async () => {
    let calls = 0;
    const fn = async () => ++calls;
    const [a, b] = await Promise.all([runOnce("u1", "k", fn), runOnce("u1", "k", fn)]);
    expect([a, b, calls]).toEqual([1, 1, 1]);
    expect(await runOnce("u1", "k", fn)).toBe(1);
  });

  it("does not share results across users, and retries after failure", async () => {
    expect(await runOnce("u1", "k2", async () => "a")).toBe("a");
    expect(await runOnce("u2", "k2", async () => "b")).toBe("b");
    await expect(runOnce("u3", "k3", async () => { throw new Error("x"); })).rejects.toThrow();
    expect(await runOnce("u3", "k3", async () => "ok")).toBe("ok");
  });
});
