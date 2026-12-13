// Cursor pagination for Prisma lists. Offset pagination skips/rescans rows and
// drifts when rows are inserted; a cursor (the last row's id) is O(1) to resume
// and stable. Fetch limit+1 rows to learn whether another page exists.
// Callers must use a deterministic orderBy that ends in `id`.
export const pageArgs = (limit: number, cursor?: string) => ({
  take: limit + 1,
  ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
});

export function toPage<T extends { id: string }>(rows: T[], limit: number) {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
}
