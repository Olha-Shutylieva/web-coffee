import type { KeyValueStorage } from "./storage.js";

const memory = new Map<string, string>();

const memoryStorage: KeyValueStorage = {
  getItem(key: string): string | null {
    return memory.get(key) ?? null;
  },
  setItem(key: string, value: string): void {
    memory.set(key, value);
  },
};

export function readBrowserStorage(): KeyValueStorage {
  try {
    return window.localStorage;
  } catch {
    return memoryStorage;
  }
}
