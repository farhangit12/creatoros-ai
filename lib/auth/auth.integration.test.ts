// @vitest-environment node
import { describe, expect, it, beforeAll, afterAll } from "vitest";

/**
 * Real signup -> login -> session -> logout flow against Better-Auth +
 * Prisma + Postgres. Requires a reachable DATABASE_URL with the Phase 1B
 * migration applied.
 *
 * Skipped automatically when DATABASE_URL still points at the local
 * placeholder from `prisma init` (no real database configured yet). This
 * suite has NOT been executed successfully as of this commit — it is
 * written against Better-Auth's documented server API shape but is
 * unverified until it can actually run against a real database.
 */
const hasRealDatabase =
  !!process.env.DATABASE_URL &&
  !process.env.DATABASE_URL.includes("localhost:5432/mydb");

describe.skipIf(!hasRealDatabase)("auth foundation (integration)", () => {
  let prisma: (typeof import("@/lib/db/client"))["prisma"];
  let auth: (typeof import("./auth"))["auth"];

  const testEmail = `vitest-${Date.now()}@example.com`;
  const testPassword = "correct-horse-battery-staple";

  beforeAll(async () => {
    ({ prisma } = await import("@/lib/db/client"));
    ({ auth } = await import("./auth"));
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma?.$disconnect();
  });

  it("signs up, creates a User + Account row, and an audit log entry", async () => {
    const { headers } = await auth.api.signUpEmail({
      body: { name: "Vitest User", email: testEmail, password: testPassword },
      returnHeaders: true,
    });

    const user = await prisma.user.findUnique({ where: { email: testEmail } });
    expect(user).not.toBeNull();
    expect(user?.email).toBe(testEmail);

    const account = await prisma.account.findFirst({
      where: { userId: user!.id, providerId: "credential" },
    });
    expect(account).not.toBeNull();
    expect(account?.password).not.toBe(testPassword); // must be hashed

    const signupAudit = await prisma.auditLog.findFirst({
      where: { userId: user!.id, event: "user.signup" },
    });
    expect(signupAudit).not.toBeNull();

    const loginAudit = await prisma.auditLog.findFirst({
      where: { userId: user!.id, event: "user.login" },
    });
    expect(loginAudit).not.toBeNull(); // session auto-created on signup

    expect(headers.get("set-cookie")).toBeTruthy();
  });

  it("logs in with the created credentials and creates a session", async () => {
    const { headers } = await auth.api.signInEmail({
      body: { email: testEmail, password: testPassword },
      returnHeaders: true,
    });

    const cookie = headers.get("set-cookie");
    expect(cookie).toBeTruthy();

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: testEmail },
    });
    const session = await auth.api.getSession({
      headers: new Headers({ cookie: cookie ?? "" }),
    });
    expect(session?.user.id).toBe(user.id);
  });

  it("rejects login with an incorrect password", async () => {
    await expect(
      auth.api.signInEmail({
        body: { email: testEmail, password: "wrong-password" },
      }),
    ).rejects.toThrow();
  });

  it("logs out and writes a logout audit event", async () => {
    const { headers: signInHeaders } = await auth.api.signInEmail({
      body: { email: testEmail, password: testPassword },
      returnHeaders: true,
    });
    const cookie = signInHeaders.get("set-cookie") ?? "";

    await auth.api.signOut({ headers: new Headers({ cookie }) });

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: testEmail },
    });
    const logoutAudit = await prisma.auditLog.findFirst({
      where: { userId: user.id, event: "user.logout" },
    });
    expect(logoutAudit).not.toBeNull();
  });
});
