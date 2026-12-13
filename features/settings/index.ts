// Public entry for the settings (Profile/preferences) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export { getProfileAction, updateProfileAction } from "./actions";

export { updateProfileSchema, type UpdateProfileInput } from "./types";
