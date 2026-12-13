"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import {
  queryMetricsSchema,
  recordMetricSchema,
  summarySchema,
} from "./types";

// Manual/imported metric entry. Real platform sync (YouTube etc.) is gated on
// OAuth keys.
export async function recordMetricAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.recordMetric>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = recordMetricSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.recordMetric(userId, parsed.data));
}

export async function queryMetricsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.queryMetrics>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = queryMetricsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.queryMetrics(userId, parsed.data));
}

export async function metricsSummaryAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.summarize>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = summarySchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.summarize(userId, parsed.data));
}
