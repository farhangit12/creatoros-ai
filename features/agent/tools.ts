import { z } from "zod";
import type { Tool } from "@/lib/agent/loop";
import { retrieve } from "@/features/rag";
import { createMemoryAction } from "@/features/memory";

// The allow-list: the ONLY things an agent can do. Each tool validates its own
// input and goes through the owning feature's public entry, so ownership and
// validation rules still apply (the agent gets no extra privileges).
const searchKnowledge: Tool = {
  name: "search_knowledge",
  description: "Search the user's own documents and saved memories.",
  schema: z.object({ query: z.string().trim().min(1).max(500) }).strict(),
  risky: false,
  async run(userId, input) {
    const { query } = input as { query: string };
    const hits = await retrieve(userId, query, 4);
    return hits.length ? hits.map((h) => `${h.title ?? h.sourceType}: ${h.content}`).join("\n---\n") : "No relevant results.";
  },
};

const saveMemory: Tool = {
  name: "save_memory",
  description: "Save a note to the user's long-term memory (requires approval).",
  schema: z
    .object({
      title: z.string().trim().min(1).max(100),
      content: z.string().trim().min(1).max(4000),
      category: z.string().trim().min(1).max(50),
    })
    .strict(),
  risky: true,
  async run(_userId, input) {
    const r = await createMemoryAction(input);
    if (!r.ok) throw new Error(r.error);
    return `Saved memory ${r.data.id}`;
  },
};

export const agentTools = new Map<string, Tool>([searchKnowledge, saveMemory].map((t) => [t.name, t]));
