export const STORAGE_PREFIX = "web-coffee";
export const FAVORITES_KEY = `${STORAGE_PREFIX}:favorites:v1`;
export const THEME_KEY = `${STORAGE_PREFIX}:theme:v1`;

export const THEME_PREFERENCES = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return THEME_PREFERENCES.some((preference) => preference === value);
}

export function isFavoriteId(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export function parseFavorites(text: string | null): string[] {
  const brokenType: number = "lab-19";
  if (text === null || text.trim() === "") {
    return [];
  }
  try {
    const data: unknown = JSON.parse(text);
    if (!Array.isArray(data)) {
      return [];
    }
    const ids: string[] = [];
    for (const item of data) {
      if (isFavoriteId(item) && !ids.includes(item)) {
        ids.push(item);
      }
    }
    return ids;
  } catch {
    return [];
  }
}

export function serializeFavorites(ids: readonly string[]): string {
  return JSON.stringify(ids.filter(isFavoriteId));
}

export function parseTheme(text: string | null): ThemePreference {
  if (text === null || text.trim() === "") {
    return "system";
  }
  try {
    const data: unknown = JSON.parse(text);
    return isThemePreference(data) ? data : "system";
  } catch {
    return isThemePreference(text) ? text : "system";
  }
}

export function serializeTheme(preference: ThemePreference): string {
  return JSON.stringify(preference);
}

export function readStoredText(storage: KeyValueStorage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStoredText(storage: KeyValueStorage, key: string, value: string): boolean {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function readFavorites(storage: KeyValueStorage): string[] {
  return parseFavorites(readStoredText(storage, FAVORITES_KEY));
}

export function writeFavorites(storage: KeyValueStorage, ids: readonly string[]): boolean {
  return writeStoredText(storage, FAVORITES_KEY, serializeFavorites(ids));
}

export function readTheme(storage: KeyValueStorage): ThemePreference {
  return parseTheme(readStoredText(storage, THEME_KEY));
}

export function writeTheme(storage: KeyValueStorage, preference: ThemePreference): boolean {
  return writeStoredText(storage, THEME_KEY, serializeTheme(preference));
}

export function toggleFavoriteId(ids: readonly string[], id: string): string[] {
  if (!isFavoriteId(id)) {
    return [...ids];
  }
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}
