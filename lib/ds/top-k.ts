// Top-k by score using a bounded min-heap: O(n log k) time, O(k) memory — better
// than sorting all n when n is large and k small (e.g. vector search).
export function topK<T>(items: Iterable<T>, k: number, score: (t: T) => number): T[] {
  if (k <= 0) return [];
  const heap: { s: number; v: T }[] = [];

  const up = (i: number) => {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].s <= heap[i].s) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const down = (i: number) => {
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let m = i;
      if (l < heap.length && heap[l].s < heap[m].s) m = l;
      if (r < heap.length && heap[r].s < heap[m].s) m = r;
      if (m === i) return;
      [heap[m], heap[i]] = [heap[i], heap[m]];
      i = m;
    }
  };

  for (const v of items) {
    const s = score(v);
    if (heap.length < k) {
      heap.push({ s, v });
      up(heap.length - 1);
    } else if (s > heap[0].s) {
      heap[0] = { s, v };
      down(0);
    }
  }
  return heap.sort((a, b) => b.s - a.s).map((e) => e.v);
}

export function cosineSimilarity(a: ArrayLike<number>, b: ArrayLike<number>): number {
  if (a.length !== b.length) throw new Error("vector length mismatch");
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na === 0 || nb === 0 ? 0 : dot / Math.sqrt(na * nb);
}
