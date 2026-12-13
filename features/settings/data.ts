import { prisma } from "@/lib/db/client";
import type { UpdateProfileInput } from "./types";

// One profile per user (userId unique). Always keyed by the session userId.

export function getProfile(userId: string) {
  // Ensures a row exists with schema defaults.
  return prisma.profile.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export function updateProfile(userId: string, input: UpdateProfileInput) {
  return prisma.profile.upsert({
    where: { userId },
    update: input,
    create: { ...input, userId },
  });
}
