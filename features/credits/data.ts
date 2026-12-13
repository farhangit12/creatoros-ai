import { prisma } from "@/lib/db/client";

// One metering row per user (userId is unique). Credit accounting lives on the
// server, never from the browser (Rule 11); AI features spend through
// consumeCredits (Rule 26). Real billing (Polar) is wired separately and later.

export function getCreditUsage(userId: string) {
  // Ensures a row exists with schema defaults (used 0, total 5000, plan Free).
  return prisma.creditUsage.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

// Spends credits if the balance allows. Optimistic lock on `used`: if another
// request changed it between our read and write, the update matches 0 rows and
// we report failure instead of overspending.
export async function consumeCredits(userId: string, amount: number) {
  const row = await getCreditUsage(userId);
  if (row.used + amount > row.total) return false;
  const result = await prisma.creditUsage.updateMany({
    where: { userId, used: row.used },
    data: { used: { increment: amount } },
  });
  return result.count > 0;
}

// Gives credits back when a paid step failed afterwards. Floors at 0.
export async function refundCredits(userId: string, amount: number) {
  const row = await getCreditUsage(userId);
  await prisma.creditUsage.updateMany({
    where: { userId },
    data: { used: Math.max(0, row.used - amount) },
  });
}
