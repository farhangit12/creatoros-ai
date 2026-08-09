import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

function makeRequest(path: string, cookie?: string) {
  const headers = new Headers();
  if (cookie) headers.set("cookie", cookie);
  return new NextRequest(new URL(path, "http://localhost:3000"), {
    headers,
  });
}

describe("proxy (protected-route boundary)", () => {
  it("allows the public landing page without a session cookie", async () => {
    const response = await proxy(makeRequest("/"));
    expect(response.status).not.toBe(307);
  });

  it("allows /login and /signup without a session cookie", async () => {
    const loginResponse = await proxy(makeRequest("/login"));
    const signupResponse = await proxy(makeRequest("/signup"));
    expect(loginResponse.status).not.toBe(307);
    expect(signupResponse.status).not.toBe(307);
  });

  it("allows /api/auth/* without a session cookie", async () => {
    const response = await proxy(makeRequest("/api/auth/sign-in/email"));
    expect(response.status).not.toBe(307);
  });

  it("redirects an unauthenticated request to a non-public path to /login", async () => {
    const response = await proxy(makeRequest("/dashboard"));
    expect(response.status).toBe(307);
    const location = response.headers.get("location");
    expect(location).toContain("/login");
    expect(location).toContain("redirectTo=%2Fdashboard");
  });

  it("does not redirect a non-public path when a Better-Auth session cookie is present", async () => {
    const response = await proxy(
      makeRequest("/dashboard", "better-auth.session_token=fake-token-value"),
    );
    expect(response.status).not.toBe(307);
  });
});
