// Payments interface (Rule 3/11). No real provider is integrated (Polar.sh was
// mentioned but no integration exists in this repo). Only a fake exists; the
// real one needs account keys + webhook secret and implements this interface.
// Amounts are server-side only and integer minor units (never client floats).

export type Plan = "Free" | "Pro";

export interface PaymentsProvider {
  readonly isMock: boolean;
  /** Idempotent per key: the same key always returns the same session. */
  createCheckout(input: {
    userId: string;
    plan: Plan;
    idempotencyKey: string;
  }): Promise<{ checkoutId: string; url: string }>;
}

export function createFakePayments(): PaymentsProvider {
  const sessions = new Map<string, { checkoutId: string; url: string }>();
  return {
    isMock: true,
    async createCheckout({ userId, plan, idempotencyKey }) {
      const key = `${userId}:${idempotencyKey}`;
      const existing = sessions.get(key);
      if (existing) return existing;
      const checkoutId = `mock_${sessions.size + 1}`;
      const created = { checkoutId, url: `https://mock-checkout.invalid/${plan}/${checkoutId}` };
      sessions.set(key, created);
      return created;
    },
  };
}

// Single swap point: return a real provider here once keys exist.
export const payments: PaymentsProvider = createFakePayments();
