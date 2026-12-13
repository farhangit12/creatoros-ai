import { prisma } from "@/lib/db/client";
import type {
  QueryMetricsInput,
  RecordMetricInput,
  SummaryInput,
} from "./types";

// Records are append-only metrics (no soft delete). Every query scoped by userId.
const DEFAULT_LIMIT = 100;

function dateRange(from?: Date, to?: Date) {
  if (!from && !to) return {};
  return { date: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } };
}

export function recordMetric(userId: string, input: RecordMetricInput) {
  return prisma.analyticsRecord.create({ data: { ...input, userId } });
}

export function queryMetrics(userId: string, opts: QueryMetricsInput = {}) {
  return prisma.analyticsRecord.findMany({
    where: {
      userId,
      ...(opts.metric ? { metric: opts.metric } : {}),
      ...(opts.platform ? { platform: opts.platform } : {}),
      ...dateRange(opts.from, opts.to),
    },
    orderBy: { date: "desc" },
    take: opts.limit ?? DEFAULT_LIMIT,
  });
}

export async function summarize(userId: string, input: SummaryInput) {
  const rows = await prisma.analyticsRecord.groupBy({
    by: ["metric"],
    where: {
      userId,
      ...(input.platform ? { platform: input.platform } : {}),
      ...dateRange(input.from, input.to),
    },
    _sum: { value: true },
    orderBy: { metric: "asc" },
    take: 100,
  });
  return rows.map((r) => ({ metric: r.metric, total: r._sum.value ?? 0 }));
}
