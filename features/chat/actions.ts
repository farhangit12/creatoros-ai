"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { consumeCredits, refundCredits } from "@/features/credits";
import { retrieve } from "@/features/rag";
import { CREDIT_COST, getAiProvider } from "@/lib/ai/provider";
import { getEmbedder } from "@/lib/ai/embeddings";
import { detectInjection, sanitizeOutput } from "@/lib/ai/guardrails";
import { renderPrompt } from "@/lib/ai/prompts";
import { withRetry, withTimeout } from "@/lib/ai/resilience";
import { SemanticCache } from "@/lib/ai/semantic-cache";
import { compactContext } from "@/lib/ai/tokens";
import type { ChatTurn } from "@/lib/ai/provider";
import { runOnce } from "@/lib/ds/idempotency";
import { RateLimiter } from "@/lib/ds/rate-limit";
import * as data from "./data";
import {
  addMessageSchema,
  createConversationSchema,
  listConversationsSchema,
  listMessagesSchema,
  sendMessageSchema,
  updateConversationSchema,
} from "./types";

const CONTEXT_MESSAGES = 20; // newest turns loaded from the DB
const CONTEXT_TOKENS = 3000; // token budget for history sent to the model
const RAG_TOKENS = 800; // room reserved for system prompt + retrieved excerpts
const MAX_REPLY_CHARS = 4000; // per-call output budget (Rule 26)

// 10 messages burst, then 10/min sustained, per user.
const chatLimiter = new RateLimiter(10, 10 / 60);
// Per-user answer cache; 10-minute TTL bounds staleness after memory/doc edits.
const answerCache = new SemanticCache(getEmbedder(), 0.97, 50, 10 * 60_000);

// Extractive summary of dropped turns: no extra model call, so no hidden spend (Rule 26).
const summarize = async (dropped: ChatTurn[]) =>
  dropped.map((m) => `${m.role}: ${m.content.slice(0, 120)}`).join(" | ");

export async function createConversationAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createConversation>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createConversationSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.createConversation(userId, parsed.data));
}

export async function listConversationsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listConversations>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listConversationsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listConversations(userId, parsed.data));
}

export async function getConversationAction(
  id: string,
): Promise<
  ActionResult<NonNullable<Awaited<ReturnType<typeof data.getConversation>>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const conversation = await data.getConversation(userId, id);
  if (!conversation) return fail("Not found");
  return ok(conversation);
}

export async function updateConversationAction(
  id: string,
  input: unknown,
): Promise<
  ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateConversation>>>>
> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateConversationSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const conversation = await data.updateConversation(userId, id, parsed.data);
  if (!conversation) return fail("Not found");
  return ok(conversation);
}

export async function deleteConversationAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteConversation(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}

export async function addMessageAction(
  conversationId: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.addMessage>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = addMessageSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const message = await data.addMessage(userId, conversationId, parsed.data);
  if (!message) return fail("Not found");
  return ok(message);
}

export async function listMessagesAction(
  conversationId: string,
  input: unknown = {},
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.listMessages>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listMessagesSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const messages = await data.listMessages(userId, conversationId, parsed.data);
  if (!messages) return fail("Not found");
  return ok(messages);
}

// Stores the user's message, gets a reply from the AI provider (currently the
// MOCK fake — no real model) and stores it.
//  - rate-limited per user; optional idempotencyKey makes retries safe (no double charge)
//  - injection-looking input gets NO private context (no retrieval, no cache)
//  - context = system prompt + the user's own retrieved docs/memories (marked
//    untrusted) + token-budgeted history, older turns compacted into a summary
//  - credits spent server-side, refunded on provider failure; reply stored as plain text
export async function sendMessageAction(
  conversationId: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.addMessage>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");
  const { content, idempotencyKey } = parsed.data;

  const run = () => generateReply(userId, conversationId, content);
  return idempotencyKey ? runOnce(userId, `chat:${conversationId}:${idempotencyKey}`, run) : run();
}

async function generateReply(userId: string, conversationId: string, content: string) {
  if (!chatLimiter.take(userId).allowed) return fail("Rate limited");

  const stored = await data.addMessage(userId, conversationId, { role: "user", content });
  if (!stored) return fail("Not found");

  const suspicious = detectInjection(content).flagged;

  if (!suspicious) {
    const cached = await answerCache.get(userId, content);
    if (cached) {
      const reply = await data.addMessage(userId, conversationId, { role: "assistant", content: cached });
      if (reply) return ok(reply);
    }
  }

  if (!(await consumeCredits(userId, CREDIT_COST.chat))) {
    return fail("Insufficient credits");
  }

  try {
    const system: ChatTurn[] = [{ role: "system", content: renderPrompt("chat.system").text }];
    if (!suspicious) {
      const hits = await retrieve(userId, content, 3);
      if (hits.length) {
        const excerpts = hits.map((h) => `[${h.title ?? h.sourceType}] ${h.content}`).join("\n");
        system.push({ role: "system", content: renderPrompt("rag.context", { excerpts }).text });
      }
    }

    const history = await data.recentMessages(userId, conversationId, CONTEXT_MESSAGES);
    const turns = await compactContext(
      (history ?? []).map((m) => ({ role: m.role, content: m.content })),
      CONTEXT_TOKENS,
      summarize,
      RAG_TOKENS,
    );

    const { text } = await withRetry(
      () => withTimeout(() => getAiProvider().generateText({ messages: [...system, ...turns], maxOutputChars: MAX_REPLY_CHARS }), 20_000),
      { retries: 1 },
    );
    const answer = sanitizeOutput(text, MAX_REPLY_CHARS) || "(empty reply)";
    const reply = await data.addMessage(userId, conversationId, { role: "assistant", content: answer });
    if (!reply) throw new Error("conversation vanished");
    if (!suspicious) await answerCache.set(userId, content, answer);
    return ok(reply);
  } catch {
    await refundCredits(userId, CREDIT_COST.chat);
    return fail("Generation failed");
  }
}
