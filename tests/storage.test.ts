import { describe, expect, it } from "vitest";
import {
  FAVORITES_KEY,
  THEME_KEY,
  parseFavorites,
  parseTheme,
  readFavorites,
  readTheme,
  serializeFavorites,
  serializeTheme,
  toggleFavoriteId,
  writeFavorites,
  writeTheme,
  type KeyValueStorage,
} from "../src/storage.js";

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key: string): string | null {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      data.set(key, value);
    },
  };
}

describe("збереження вибраного і теми", () => {
  it.each([
    { text: null, expected: [] },
    { text: "", expected: [] },
    { text: "{broken", expected: [] },
    { text: "[1,2]", expected: [] },
    { text: '["c1","c1","", "c2"]', expected: ["c1", "c2"] },
  ])("розбирає вибране з $text", ({ text, expected }) => {
    expect(parseFavorites(text)).toEqual(expected);
  });

  it.each([
    { text: null, expected: "system" },
    { text: '"dark"', expected: "dark" },
    { text: "light", expected: "light" },
    { text: '"neon"', expected: "system" },
    { text: "{broken", expected: "system" },
  ])("розбирає тему з $text", ({ text, expected }) => {
    expect(parseTheme(text)).toBe(expected);
  });

  it("серіалізує вибране і тему", () => {
    expect(serializeFavorites(["c1", ""])).toBe('["c1"]');
    expect(serializeTheme("dark")).toBe('"dark"');
  });

  it("читає збережені значення за ключами проєкту", () => {
    const storage = memoryStorage({
      [FAVORITES_KEY]: '["c2"]',
      [THEME_KEY]: '"light"',
    });
    expect(readFavorites(storage)).toEqual(["c2"]);
    expect(readTheme(storage)).toBe("light");
  });

  it("повертає значення за замовчуванням, якщо читання кидає виняток", () => {
    const storage: KeyValueStorage = {
      getItem(): string | null {
        throw new Error("blocked");
      },
      setItem(): void {
        return;
      },
    };
    expect(readFavorites(storage)).toEqual([]);
    expect(readTheme(storage)).toBe("system");
  });

  it("повідомляє про невдалий запис, зокрема переповнене сховище", () => {
    const storage: KeyValueStorage = {
      getItem(): string | null {
        return null;
      },
      setItem(): void {
        throw new DOMException("quota", "QuotaExceededError");
      },
    };
    expect(writeFavorites(storage, ["c1"])).toBe(false);
    expect(writeTheme(storage, "dark")).toBe(false);
  });

  it("додає і прибирає ідентифікатор вибраного", () => {
    expect(toggleFavoriteId(["c1"], "c2")).toEqual(["c1", "c2"]);
    expect(toggleFavoriteId(["c1", "c2"], "c1")).toEqual(["c2"]);
  });
});
