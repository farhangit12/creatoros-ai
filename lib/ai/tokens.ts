import type { ChatTurn } from "./provider";

// ~4 chars/token is the standard rough estimate for English. It is a budget
// guard, not a billing meter; swap for the provider's tokenizer when a real
// provider exists.
export const estimateTokens = (text: string) => Math.ceil(text.length / 4);

export type ContextResult = { messages: ChatTurn[]; dropped: ChatTurn[] };

// Sliding window: keep the newest messages that fit `budgetTokens` (always at
// least the latest one), after reserving room for the system prompt + extras.
// Older turns that don't fit are returned in `dropped` so the caller can
// summarize them (see compactContext).
export function fitToBudget(
  messages: ChatTurn[],
  budgetTokens: number,
  reservedTokens = 0,
): ContextResult {
  let remaining = budgetTokens - reservedTokens;
  let start = messages.length;
  for (let i = messages.length - 1; i >= 0; i--) {
    const cost = estimateTokens(messages[i].content);
    if (cost > remaining && start < messages.length) break;
    remaining -= cost;
    start = i;
  }
  return { messages: messages.slice(start), dropped: messages.slice(0, start) };
}

// Context compaction: dropped turns become one short summary message, so long
// conversations keep their gist inside the token budget.
export async function compactContext(
  messages: ChatTurn[],
  budgetTokens: number,
  summarize: (dropped: ChatTurn[]) => Promise<string>,
  reservedTokens = 0,
): Promise<ChatTurn[]> {
  // Reserve room for the summary itself (~15% of the budget).
  const summaryRoom = Math.floor(budgetTokens * 0.15);
  const { messages: kept, dropped } = fitToBudget(messages, budgetTokens - summaryRoom, reservedTokens);
  if (dropped.length === 0) return kept;
  const summary = (await summarize(dropped)).slice(0, summaryRoom * 4);
  return [{ role: "system", content: `Summary of earlier conversation: ${summary}` }, ...kept];
}
