import { formatFavoriteCount } from "./format.js";
import {
  readFavorites,
  toggleFavoriteId,
  writeFavorites,
  type KeyValueStorage,
} from "./storage.js";

export function applyFavoriteState(root: ParentNode, ids: readonly string[]): void {
  const buttons = root.querySelectorAll("[data-action='favorite']");
  for (const button of buttons) {
    if (!(button instanceof HTMLButtonElement)) {
      continue;
    }
    const card = button.closest(".card");
    const id = card instanceof HTMLElement ? card.dataset.id : undefined;
    const pressed = id !== undefined && ids.includes(id);
    button.setAttribute("aria-pressed", String(pressed));
    button.setAttribute("aria-label", pressed ? "Прибрати з вибраного" : "У вибране");
  }
}

export function renderFavoriteCount(counter: HTMLElement, ids: readonly string[]): void {
  counter.textContent = formatFavoriteCount(ids.length);
}

export function persistFavoriteToggle(
  storage: KeyValueStorage,
  id: string,
): { ids: string[]; saved: boolean } {
  const ids = toggleFavoriteId(readFavorites(storage), id);
  return { ids, saved: writeFavorites(storage, ids) };
}
