// Timeout + capped retries with exponential backoff and jitter (Rule 13).
export class TimeoutError extends Error {
  constructor(ms: number) {
    super(`timed out after ${ms}ms`);
  }
}

export function withTimeout<T>(fn: () => Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new TimeoutError(ms)), ms);
    fn().then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); },
    );
  });
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: {
    retries?: number; // extra attempts after the first (capped at 5)
    baseMs?: number;
    shouldRetry?: (e: unknown) => boolean;
    sleep?: (ms: number) => Promise<void>;
  } = {},
): Promise<T> {
  const retries = Math.min(opts.retries ?? 2, 5);
  const baseMs = opts.baseMs ?? 200;
  const shouldRetry = opts.shouldRetry ?? (() => true);
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= retries || !shouldRetry(e)) throw e;
      await sleep(baseMs * 2 ** attempt * (0.5 + Math.random() / 2));
    }
  }
}
