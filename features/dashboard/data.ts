import { prisma } from "@/lib/db/client";

// Read-only aggregation across modules: counts + credit snapshot in a single
// parallel round trip. It reads other slices' tables directly (counts only,
// never rows) — the one deliberate exception to Rule 2, because routing each
// count through a feature's public entry would add ~10 list calls per load.
// Every query is scoped by userId (+ deletedAt: null where the model has it).
export async function getDashboardSummary(userId: string) {
  const owned = { userId, deletedAt: null };

  const [
    projects,
    scripts,
    thumbnails,
    contentItems,
    conversations,
    memoryItems,
    files,
    images,
    videos,
    workflows,
    unreadNotifications,
    credits,
  ] = await Promise.all([
    prisma.project.count({ where: owned }),
    prisma.script.count({ where: owned }),
    prisma.thumbnail.count({ where: owned }),
    prisma.contentItem.count({ where: owned }),
    prisma.conversation.count({ where: owned }),
    prisma.memoryItem.count({ where: owned }),
    prisma.file.count({ where: owned }),
    prisma.imageAsset.count({ where: owned }),
    prisma.videoAsset.count({ where: owned }),
    prisma.workflow.count({ where: owned }),
    prisma.notification.count({ where: { userId, read: false } }),
    // findUnique, not upsert: a dashboard load must not write.
    prisma.creditUsage.findUnique({
      where: { userId },
      select: { used: true, total: true, plan: true },
    }),
  ]);

  return {
    counts: {
      projects,
      scripts,
      thumbnails,
      contentItems,
      conversations,
      memoryItems,
      files,
      images,
      videos,
      workflows,
    },
    unreadNotifications,
    // No row yet = schema defaults, without creating one.
    credits: credits ?? { used: 0, total: 5000, plan: "Free" },
  };
}
