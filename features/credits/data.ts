import { prisma } from "@/lib/db/client";

// One metering row per user (userId is unique). Credit accounting lives on the
// server, never from the browser (Rule 11); the AI phase records usage here
// (Rule 26). Real billing (Polar) is wired separately and later.

export function getCreditUsage(userId: string) {
  // Ensures a row exists with schema defaults (used 0, total 5000, plan Free).
  return prisma.creditUsage.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export function recordUsage(userId: string, amount: number) {
  return prisma.creditUsage.upsert({
    where: { userId },
    update: { used: { increment: amount } },
    create: { userId, used: amount },
  });
}
