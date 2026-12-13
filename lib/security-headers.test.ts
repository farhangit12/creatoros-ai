import { describe, expect, it } from "vitest";
import { buildCsp, buildSecurityHeaders } from "./security-headers";

describe("CSP", () => {
  it("production blocks eval/plugins/framing and upgrades requests", () => {
    const csp = buildCsp(false);
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("upgrade-insecure-requests");
    expect(csp).not.toMatch(/ws:/);
  });

  it("dev additionally allows eval + websockets for HMR only", () => {
    const csp = buildCsp(true);
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("ws:");
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("is included in the header set alongside the baseline headers", () => {
    const keys = buildSecurityHeaders(false).map((h) => h.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "Content-Security-Policy",
        "Strict-Transport-Security",
        "X-Content-Type-Options",
        "X-Frame-Options",
      ]),
    );
  });
});
