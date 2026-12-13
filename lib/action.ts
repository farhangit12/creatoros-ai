import { getCurrentSession } from "@/lib/auth/session";

// Shared server-action plumbing used by every feature's actions.ts.
// Errors carry a short message only — never internals (Rule 9).
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export const ok = <T>(data: T): ActionResult<T> => ({ ok: true, data });
export const fail = (error: string): { ok: false; error: string } => ({
  ok: false,
  error,
});

export async function currentUserId(): Promise<string | null> {
  const session = await getCurrentSession();
  return session?.user?.id ?? null;
}
