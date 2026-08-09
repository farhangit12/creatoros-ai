import { describe, expect, it, vi, beforeEach } from "vitest";

const getSession = vi.fn();
const redirectMock = vi.fn((url: string) => {
  throw new Error(`REDIRECT:${url}`);
});

vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: (...args: unknown[]) => getSession(...args) } },
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
}));

import { getCurrentSession, requireSession } from "./session";

describe("getCurrentSession", () => {
  beforeEach(() => {
    getSession.mockReset();
  });

  it("returns the session from auth.api.getSession", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    const session = await getCurrentSession();
    expect(session).toEqual({ user: { id: "user_1" } });
  });

  it("returns null when there is no session", async () => {
    getSession.mockResolvedValue(null);
    const session = await getCurrentSession();
    expect(session).toBeNull();
  });
});

describe("requireSession (protected-route boundary)", () => {
  beforeEach(() => {
    getSession.mockReset();
    redirectMock.mockClear();
  });

  it("returns the session when one exists", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    const session = await requireSession();
    expect(session).toEqual({ user: { id: "user_1" } });
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects to /login when there is no session", async () => {
    getSession.mockResolvedValue(null);
    await expect(requireSession()).rejects.toThrow("REDIRECT:/login");
    expect(redirectMock).toHaveBeenCalledWith("/login");
  });
});
