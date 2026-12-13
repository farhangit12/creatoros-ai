// Public entry for the credits (usage metering) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export { getCreditUsageAction } from "./actions";

// Server-side only — never exposed as a client action.
export { consumeCredits, refundCredits } from "./data";
