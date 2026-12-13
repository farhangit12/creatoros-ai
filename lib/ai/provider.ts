// AI provider interface (Rule 24). Features depend on this, never on a vendor SDK.
// Only the fake exists today; a real provider (needs an API key) is gated and
// will implement the same interface. Output is untrusted (Rule 14): callers
// store it as plain text/URLs, never execute or render it as HTML.

export type ChatTurn = { role: "user" | "assistant" | "system"; content: string };

export interface AiProvider {
  /** True for the fake: generated output is placeholder content, not real AI. */
  readonly isMock: boolean;
  generateText(req: { messages: ChatTurn[]; maxOutputChars: number }): Promise<{ text: string }>;
  generateImage(req: { prompt: string; style?: string }): Promise<{ url: string }>;
  generateVideo(req: { prompt: string }): Promise<{ url: string; durationSec: number }>;
}

// Deterministic, offline, no keys. Clearly marked so it can't be mistaken for real output.
export const fakeAiProvider: AiProvider = {
  isMock: true,
  async generateText({ messages, maxOutputChars }) {
    const last = messages[messages.length - 1]?.content ?? "";
    const text = `[MOCK AI REPLY — no real model connected] You said: ${last}`;
    return { text: text.slice(0, maxOutputChars) };
  },
  async generateImage() {
    return { url: "https://placehold.co/1024x1024?text=MOCK+IMAGE" };
  },
  async generateVideo() {
    return { url: "https://example.com/mock-video.mp4", durationSec: 5 };
  },
};

// Single swap point: return a real provider here once keys exist.
export function getAiProvider(): AiProvider {
  return fakeAiProvider;
}

// Fixed per-call credit costs (server-side; never from the browser — Rule 11/26).
export const CREDIT_COST = { chat: 1, image: 10, video: 50 } as const;

// Provider output is untrusted (Rule 14): only accept https URLs.
export function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
