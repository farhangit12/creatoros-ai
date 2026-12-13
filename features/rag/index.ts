// Public entry for the rag (retrieval + long-term memory index) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  ingestDocumentAction,
  searchDocumentsAction,
  listDocumentsAction,
  deleteDocumentAction,
} from "./actions";

// Server-side only — used by chat (context) and memory (indexing).
export { indexSource, removeSource, retrieve } from "./service";

export {
  ingestDocumentSchema,
  searchSchema,
  type IngestDocumentInput,
  type SearchInput,
} from "./types";
