import { describe, expect, it } from "vitest";
import { createFakeStorage } from "./storage/provider";
import { createFakePayments } from "./payments/provider";
import { fakeAiProvider, isHttpsUrl } from "./ai/provider";

describe("fake storage", () => {
  it("generates server-side keys scoped by user and round-trips", async () => {
    const s = createFakeStorage();
    const { storageKey } = await s.put({ userId: "u1", bytes: new Uint8Array([1]), mimeType: "text/plain" });
    expect(storageKey.startsWith("u1/")).toBe(true);
    expect(await s.getUrl(storageKey)).toMatch(/^https:/);
    await s.remove(storageKey);
    expect(await s.getUrl(storageKey)).toBeNull();
  });
});

describe("fake payments", () => {
  it("is idempotent per user + key", async () => {
    const p = createFakePayments();
    const a = await p.createCheckout({ userId: "u1", plan: "Pro", idempotencyKey: "k1" });
    const b = await p.createCheckout({ userId: "u1", plan: "Pro", idempotencyKey: "k1" });
    const c = await p.createCheckout({ userId: "u1", plan: "Pro", idempotencyKey: "k2" });
    expect(b).toEqual(a);
    expect(c.checkoutId).not.toBe(a.checkoutId);
  });

  it("does not share idempotency keys across users", async () => {
    const p = createFakePayments();
    const a = await p.createCheckout({ userId: "u1", plan: "Pro", idempotencyKey: "k" });
    const b = await p.createCheckout({ userId: "u2", plan: "Pro", idempotencyKey: "k" });
    expect(b.checkoutId).not.toBe(a.checkoutId);
  });
});

describe("fake AI provider", () => {
  it("is marked mock, honours the output budget, returns https URLs", async () => {
    expect(fakeAiProvider.isMock).toBe(true);
    const { text } = await fakeAiProvider.generateText({
      messages: [{ role: "user", content: "x".repeat(500) }],
      maxOutputChars: 50,
    });
    expect(text.length).toBeLessThanOrEqual(50);
    expect(isHttpsUrl((await fakeAiProvider.generateImage({ prompt: "p" })).url)).toBe(true);
    expect(isHttpsUrl((await fakeAiProvider.generateVideo({ prompt: "p" })).url)).toBe(true);
  });

  it("isHttpsUrl rejects non-https schemes and garbage", () => {
    for (const bad of ["javascript:alert(1)", "http://x.com", "data:text/html,x", "nope"]) {
      expect(isHttpsUrl(bad)).toBe(false);
    }
  });
});
