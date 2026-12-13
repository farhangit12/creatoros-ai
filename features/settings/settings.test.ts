import { describe, expect, it, vi, beforeEach } from "vitest";

const { profile, getSession } = vi.hoisted(() => ({
  profile: { upsert: vi.fn() },
  getSession: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({ prisma: { profile } }));
vi.mock("@/lib/auth/session", () => ({ getCurrentSession: () => getSession() }));

import { updateProfileSchema } from "./types";
import * as data from "./data";
import { getProfileAction, updateProfileAction } from "./actions";

beforeEach(() => {
  profile.upsert.mockReset();
  getSession.mockReset();
});

describe("settings validation (Rule 7)", () => {
  it("rejects non-https avatar, bad theme/locale, unknown + empty", () => {
    for (const bad of [
      { avatarUrl: "javascript:alert(1)" },
      { avatarUrl: "http://x.com/a.png" },
      { avatarUrl: "data:image/png;base64,AAAA" },
      { theme: "neon" },
      { locale: "english" },
      { userId: "someone_else" },
      {},
    ]) {
      expect(updateProfileSchema.safeParse(bad).success).toBe(false);
    }
  });

  it("accepts valid input", () => {
    expect(
      updateProfileSchema.safeParse({
        displayName: "Ada",
        avatarUrl: "https://cdn.example.com/a.png",
        theme: "dark",
        locale: "en-US",
      }).success,
    ).toBe(true);
  });
});

describe("settings data — keyed by session user (Rule 6)", () => {
  it("update upserts on the caller's userId only", async () => {
    profile.upsert.mockResolvedValue({});
    await data.updateProfile("user_1", { theme: "dark" });
    const arg = profile.upsert.mock.calls[0][0];
    expect(arg.where).toEqual({ userId: "user_1" });
    expect(arg.create).toEqual({ theme: "dark", userId: "user_1" });
  });
});

describe("settings actions — deny by default (Rule 8)", () => {
  it("refuses with no session", async () => {
    getSession.mockResolvedValue(null);
    expect(await getProfileAction()).toEqual({ ok: false, error: "Unauthorized" });
    expect(await updateProfileAction({ theme: "dark" })).toEqual({
      ok: false,
      error: "Unauthorized",
    });
    expect(profile.upsert).not.toHaveBeenCalled();
  });
});
