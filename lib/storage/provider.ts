// File storage interface (Rule 3). Only an in-memory fake exists; a real
// provider (S3/R2/Supabase — needs keys) implements the same interface later.
// Keys are server-generated (never user-supplied paths), so no path traversal.
import { randomUUID } from "node:crypto";

export interface StorageProvider {
  readonly isMock: boolean;
  put(input: { userId: string; bytes: Uint8Array; mimeType: string }): Promise<{ storageKey: string }>;
  /** Short-lived https URL for reading; null if the key doesn't exist. */
  getUrl(storageKey: string): Promise<string | null>;
  remove(storageKey: string): Promise<void>;
}

export function createFakeStorage(): StorageProvider {
  const blobs = new Map<string, Uint8Array>();
  return {
    isMock: true,
    async put({ userId, bytes }) {
      const storageKey = `${userId}/${randomUUID()}`;
      blobs.set(storageKey, bytes);
      return { storageKey };
    },
    async getUrl(storageKey) {
      return blobs.has(storageKey) ? `https://mock-storage.invalid/${storageKey}` : null;
    },
    async remove(storageKey) {
      blobs.delete(storageKey);
    },
  };
}

// Single swap point: return a real provider here once keys exist.
export const storage: StorageProvider = createFakeStorage();
