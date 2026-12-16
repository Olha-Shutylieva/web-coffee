import { renderCatalog } from "./catalog.js";
import { filterByCategory, getComparator } from "./collection.js";
import { isAbortError } from "./errors.js";
import { formatFilterCategory, formatFoundCount } from "./format.js";
import { withTimeout } from "./latest-request.js";
import type { MenuService } from "./menu-service.js";
import type { FilterState } from "./types/filter-state.js";
import type { Item } from "./types/item.js";

const CATALOG_TIMEOUT_MS = 5000;
const LOADING_MESSAGE = "Завантаження…";
const FAILURE_MESSAGE = "Не вдалося завантажити меню. Спробуйте ще раз.";
const TIMEOUT_MESSAGE = "Час очікування вичерпано. Спробуйте ще раз.";

export interface CatalogElements {
  list: HTMLElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  pageHref: string;
  formId: string;
}

export type CatalogLoadResult =
  | { status: "shown"; found: readonly Item[] }
  | { status: "aborted" }
  | { status: "failed" };

export async function loadCatalog(
  service: MenuService,
  elements: CatalogElements,
  state: FilterState,
  signal: AbortSignal,
): Promise<CatalogLoadResult> {
  showLoading(elements);
  try {
    const found = await service.searchItems(
      state.query,
      withTimeout(signal, CATALOG_TIMEOUT_MS),
    );
    if (signal.aborted) {
      return { status: "aborted" };
    }
    const visible = filterByCategory(found, state.category).toSorted(getComparator(state.sort));
    const catalogEmpty = found.length === 0
      && state.query.trim() === ""
      && state.category === "all";
    showItems(elements, visible, state, catalogEmpty);
    return { status: "shown", found };
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return { status: "aborted" };
    }
    showFailure(elements, failureText(error));
    console.error(error);
    return { status: "failed" };
  }
}

function failureText(error: unknown): string {
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return TIMEOUT_MESSAGE;
  }
  return FAILURE_MESSAGE;
}

function showLoading(elements: CatalogElements): void {
  elements.status.textContent = LOADING_MESSAGE;
  elements.list.setAttribute("aria-busy", "true");
  elements.list.replaceChildren(createNote(LOADING_MESSAGE));
}

function showFailure(elements: CatalogElements, message: string): void {
  elements.status.textContent = message;
  elements.list.removeAttribute("aria-busy");
  elements.list.replaceChildren(createNote(message));
}

function showItems(
  elements: CatalogElements,
  items: readonly Item[],
  state: FilterState,
  catalogEmpty: boolean,
): void {
  elements.list.removeAttribute("aria-busy");
  const count = renderCatalog(elements.list, items, elements.template, elements.pageHref, {
    query: state.query,
    category: state.category,
    categoryLabel: formatFilterCategory(state.category),
    catalogEmpty,
    formId: elements.formId,
  });
  elements.status.textContent = formatFoundCount(count);
}

function createNote(message: string): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "catalog__empty";
  const paragraph = document.createElement("p");
  paragraph.textContent = message;
  item.append(paragraph);
  return item;
}
