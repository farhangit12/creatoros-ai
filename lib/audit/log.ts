import type { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/db/client";

interface AuditEventInput {
  userId?: string | null;
  event: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function logAuditEvent(input: AuditEventInput) {
  await prisma.auditLog.create({
    data: {
      userId: input.userId ?? null,
      event: input.event,
      metadata: input.metadata,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
    },
  });
}
