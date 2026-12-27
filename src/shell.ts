import { handleCatalogClick } from "./actions.js";
import { readBrowserStorage } from "./browser-storage.js";
import { applyFavoriteState, persistFavoriteToggle, renderFavoriteCount } from "./favorites.js";
import { bindNav } from "./nav-state.js";
import {
  FAVORITES_KEY,
  THEME_KEY,
  readFavorites,
  readTheme,
  type KeyValueStorage,
} from "./storage.js";
import { applyTheme, bindThemeSwitch, syncThemeInputs } from "./theme.js";

const SAVE_FAILED = "Не вдалося зберегти зміни в браузері.";

export function startShell(storage: KeyValueStorage = readBrowserStorage()): void {
  bindNav();
  const status = document.querySelector("#storage-status");
  const counter = document.querySelector(".favorites");
  const themeGroup = document.querySelector(".theme-switch");

  const showStatus = (message: string): void => {
    if (status instanceof HTMLElement) {
      status.textContent = message;
    }
  };

  const refreshFavorites = (): void => {
    const ids = readFavorites(storage);
    applyFavoriteState(document, ids);
    if (counter instanceof HTMLElement) {
      renderFavoriteCount(counter, ids);
    }
  };

  if (themeGroup instanceof HTMLElement) {
    bindThemeSwitch(themeGroup, storage, document.documentElement, () => {
      showStatus(SAVE_FAILED);
    });
  } else {
    applyTheme(document.documentElement, readTheme(storage));
  }

  refreshFavorites();

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const button = event.target.closest("[data-action='favorite']");
    if (!(button instanceof HTMLButtonElement)) {
      return;
    }
    const card = button.closest(".card");
    const id = card instanceof HTMLElement ? card.dataset.id : undefined;
    if (id === undefined || id === "") {
      return;
    }
    const result = persistFavoriteToggle(storage, id);
    applyFavoriteState(document, result.ids);
    if (counter instanceof HTMLElement) {
      renderFavoriteCount(counter, result.ids);
    }
    if (!result.saved) {
      showStatus(SAVE_FAILED);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== FAVORITES_KEY && event.key !== THEME_KEY) {
      return;
    }
    refreshFavorites();
    const preference = readTheme(storage);
    applyTheme(document.documentElement, preference);
    if (themeGroup instanceof HTMLElement) {
      syncThemeInputs(themeGroup, preference);
    }
  });
}

export function refreshFavoriteView(storage: KeyValueStorage = readBrowserStorage()): void {
  const ids = readFavorites(storage);
  applyFavoriteState(document, ids);
  const counter = document.querySelector(".favorites");
  if (counter instanceof HTMLElement) {
    renderFavoriteCount(counter, ids);
  }
}

export function bindCardActions(list: HTMLElement): void {
  list.addEventListener("click", (event) => {
    handleCatalogClick(event, list);
  });
}
