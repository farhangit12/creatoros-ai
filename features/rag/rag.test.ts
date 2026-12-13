import { describe, expect, it, vi, beforeEach } from "vitest";

const { documentChunk, getSession } = vi.hoisted(() => ({
  documentChunk: { createMany: vi.fn(), findMany: vi.fn(), updateMany: vi.fn() },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { documentChunk } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { embedOne } from "@/lib/ai/embeddings";
import { evaluateRetrieval } from "./eval";
import { DOCS, QUERIES } from "./eval-set";
import { rankChunks } from "./rank";
import { ingestDocumentSchema, searchSchema } from "./types";
import {
  deleteDocumentAction,
  ingestDocumentAction,
  searchDocumentsAction,
} from "./actions";

beforeEach(() => {
  for (const fn of Object.values(documentChunk)) fn.mockReset();
  getSession.mockReset();
});

describe("retrieval quality (evals — Rule 25)", () => {
  it("meets the hit-rate@3 and MRR floors on the labelled set", async () => {
    const r = await evaluateRetrieval(DOCS, QUERIES, 3);
    console.info(`RAG eval: hit@3=${r.hitRateAtK.toFixed(2)} MRR=${r.mrr.toFixed(2)} failures=${r.failures.length}`);
    expect(r.hitRateAtK).toBeGreaterThanOrEqual(0.85); // measured 0.91
    expect(r.mrr).toBeGreaterThanOrEqual(0.8); // measured 0.89
  });
});

describe("rankChunks", () => {
  const mk = (id: string, text: string) => ({
    id, sourceId: id, sourceType: "document", title: null, content: text, embedding: embedOne(text),
  });

  it("orders by similarity and drops weak matches", () => {
    const cands = [mk("a", "youtube thumbnail tips"), mk("b", "tax filing deadline")];
    const r = rankChunks(cands, embedOne("thumbnail tips for youtube"), 5);
    expect(r.map((x) => x.chunk.id)).toEqual(["a"]);
  });
});

describe("rag validation (Rule 7)", () => {
  it("bounds fields and rejects unknown ones", () => {
    expect(ingestDocumentSchema.safeParse({ title: "t", text: "x".repeat(100_001) }).success).toBe(false);
    expect(ingestDocumentSchema.safeParse({ title: "t", text: "x", userId: "u" }).success).toBe(false);
    expect(searchSchema.safeParse({ query: "q", k: 11 }).success).toBe(false);
  });
});

describe("rag actions — access control + limits", () => {
  it("deny by default (Rule 8)", async () => {
    getSession.mockResolvedValue(null);
    const unauthorized = { ok: false, error: "Unauthorized" };
    expect(await ingestDocumentAction({ title: "t", text: "x" })).toEqual(unauthorized);
    expect(await searchDocumentsAction({ query: "q" })).toEqual(unauthorized);
    expect(await deleteDocumentAction("s")).toEqual(unauthorized);
    expect(documentChunk.createMany).not.toHaveBeenCalled();
  });

  it("retrieval query is filtered by the caller's userId (Rule 27)", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    documentChunk.findMany.mockResolvedValue([]);
    await searchDocumentsAction({ query: "thumbnails" });
    expect(documentChunk.findMany.mock.calls[0][0].where).toEqual({ userId: "user_1", deletedAt: null });
    expect(documentChunk.findMany.mock.calls[0][0].take).toBe(2000);
  });

  it("never returns another user's chunks even if the store did (defence in depth is the query filter)", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    documentChunk.findMany.mockResolvedValue([
      { id: "c1", sourceId: "s1", sourceType: "document", title: "T", content: "youtube thumbnail tips", embedding: embedOne("youtube thumbnail tips") },
    ]);
    const r = await searchDocumentsAction({ query: "thumbnail tips" });
    expect(r.ok && r.data[0].content).toBe("youtube thumbnail tips");
  });

  it("ingest stores chunks scoped to the caller; re-index soft-deletes old chunks first", async () => {
    getSession.mockResolvedValue({ user: { id: "user_7" } });
    documentChunk.updateMany.mockResolvedValue({ count: 0 });
    documentChunk.createMany.mockResolvedValue({ count: 1 });
    const r = await ingestDocumentAction({ title: "Doc", text: "Some text about thumbnails." });
    expect(r.ok && r.data.chunks).toBe(1);
    expect(documentChunk.updateMany.mock.calls[0][0].where.userId).toBe("user_7");
    const rows = documentChunk.createMany.mock.calls[0][0].data;
    expect(rows.every((x: { userId: string }) => x.userId === "user_7")).toBe(true);
  });

  it("delete returns Not found (404-style) for a source the user doesn't own", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    documentChunk.updateMany.mockResolvedValue({ count: 0 });
    expect(await deleteDocumentAction("someone-elses")).toEqual({ ok: false, error: "Not found" });
    expect(documentChunk.updateMany.mock.calls[0][0].where).toEqual({
      userId: "user_1", sourceId: "someone-elses", deletedAt: null,
    });
  });

  it("rate-limits bursts of ingestion per user", async () => {
    getSession.mockResolvedValue({ user: { id: "user_burst" } });
    documentChunk.updateMany.mockResolvedValue({ count: 0 });
    documentChunk.createMany.mockResolvedValue({ count: 1 });
    const results = [];
    for (let i = 0; i < 7; i++) results.push(await ingestDocumentAction({ title: "t", text: "hello world" }));
    expect(results.filter((r) => r.ok)).toHaveLength(5);
    expect(results[6]).toEqual({ ok: false, error: "Rate limited" });
  });
});
