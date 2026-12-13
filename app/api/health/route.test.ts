import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /api/health", () => {
  it("returns ok with a timestamp", async () => {
    const res = GET();
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(() => new Date(body.time).toISOString()).not.toThrow();
    expect(new Date(body.time).toISOString()).toBe(body.time);
  });
});
