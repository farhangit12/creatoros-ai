// Public entry for the analytics feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  recordMetricAction,
  queryMetricsAction,
  metricsSummaryAction,
} from "./actions";

export {
  recordMetricSchema,
  queryMetricsSchema,
  summarySchema,
  type RecordMetricInput,
  type QueryMetricsInput,
  type SummaryInput,
} from "./types";
