import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db/client";
import { env } from "@/lib/env";
import { logAuditEvent } from "@/lib/audit/log";

async function safeAuditEvent(
  ...args: Parameters<typeof logAuditEvent>
) {
  try {
    await logAuditEvent(...args);
  } catch (error) {
    console.error("Failed to write audit log entry:", error);
  }
}

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once per day of activity
  },
  advanced: {
    useSecureCookies: env.NODE_ENV === "production",
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await safeAuditEvent({
            userId: user.id,
            event: "user.signup",
            metadata: { email: user.email },
          });
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          await safeAuditEvent({
            userId: session.userId,
            event: "user.login",
            ipAddress: session.ipAddress,
            userAgent: session.userAgent,
          });
        },
      },
      delete: {
        after: async (session) => {
          await safeAuditEvent({
            userId: session.userId,
            event: "user.logout",
            ipAddress: session.ipAddress,
            userAgent: session.userAgent,
          });
        },
      },
    },
  },
  plugins: [nextCookies()],
});
