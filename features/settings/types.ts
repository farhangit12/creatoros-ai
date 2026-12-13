import { z } from "zod";

// avatarUrl must be https (it is rendered by the browser) — no javascript:/data: URLs.
const httpsUrl = z
  .string()
  .max(500)
  .refine((v) => {
    try {
      return new URL(v).protocol === "https:";
    } catch {
      return false;
    }
  }, "must be an https URL");

export const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1).max(100).nullable().optional(),
    bio: z.string().trim().max(500).nullable().optional(),
    avatarUrl: httpsUrl.nullable().optional(),
    theme: z.enum(["system", "light", "dark"]).optional(),
    locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/).optional(),
    aiModel: z.string().trim().min(1).max(50).optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, "no fields to update");
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
