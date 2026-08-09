import { afterEach, describe, expect, it, vi } from "vitest";

const REQUIRED_ENV = {
  DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
  BETTER_AUTH_SECRET: "a".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
};

async function loadEnvWith(overrides: Record<string, string | undefined>) {
  vi.resetModules();
  const original = { ...process.env };
  Object.assign(process.env, REQUIRED_ENV, overrides);
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) delete process.env[key];
  }
  try {
    return await import("./env");
  } finally {
    process.env = original;
  }
}

describe("env validation", () => {
  afterEach(() => {
    vi.resetModules();
  });

  it("parses successfully when all required variables are present", async () => {
    const { env } = await loadEnvWith({});
    expect(env.DATABASE_URL).toBe(REQUIRED_ENV.DATABASE_URL);
    expect(env.BETTER_AUTH_URL).toBe(REQUIRED_ENV.BETTER_AUTH_URL);
  });

  it("throws when DATABASE_URL is missing", async () => {
    await expect(
      loadEnvWith({ DATABASE_URL: undefined }),
    ).rejects.toThrow();
  });

  it("throws when BETTER_AUTH_SECRET is too short", async () => {
    await expect(
      loadEnvWith({ BETTER_AUTH_SECRET: "too-short" }),
    ).rejects.toThrow();
  });

  it("throws when BETTER_AUTH_URL is missing", async () => {
    await expect(
      loadEnvWith({ BETTER_AUTH_URL: undefined }),
    ).rejects.toThrow();
  });

  it("defaults NODE_ENV to development when unset", async () => {
    const { env } = await loadEnvWith({ NODE_ENV: undefined });
    expect(env.NODE_ENV).toBe("development");
  });
});
