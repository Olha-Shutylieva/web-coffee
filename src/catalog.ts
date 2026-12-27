import { createCard } from "./card.js";
import { requireElement } from "./dom.js";
import { createHighlightedText } from "./highlight.js";
import type { CategoryFilter } from "./types/filter-state.js";
import type { Item } from "./types/item.js";

export interface CatalogOptions {
  query?: string;
  category?: CategoryFilter;
  categoryLabel?: string;
  catalogEmpty?: boolean;
  formId?: string;
}

export function createEmptyState(): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "catalog__empty";
  const message = document.createElement("p");
  message.textContent = "У меню ще немає позицій.";
  item.append(message);
  return item;
}

export function renderCatalog(
  list: HTMLElement,
  items: readonly Item[],
  template: HTMLTemplateElement,
  pageHref: string,
  view: CatalogOptions = {},
): number {
  const query = view.query ?? "";
  if (items.length === 0) {
    const empty = view.catalogEmpty === false
      ? createFilteredEmptyState(view)
      : createEmptyState();
    list.replaceChildren(empty);
    return 0;
  }

  const cards = items.map((item, index) => {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    const card = createCard(item, template, pageHref, index);
    const title = requireElement(".card__title-link", HTMLAnchorElement, card);
    title.replaceChildren(...createHighlightedText(item.title, query));
    entry.append(card);
    return entry;
  });

  list.replaceChildren(...cards);
  return cards.length;
}

export function emptyCatalogMessage(view: CatalogOptions): string {
  if (view.catalogEmpty === false) {
    return emptyFilterMessage(view);
  }
  return "У меню ще немає позицій.";
}

function emptyFilterMessage(view: CatalogOptions): string {
  const query = (view.query ?? "").trim();
  const category = view.category ?? "all";
  const label = view.categoryLabel ?? "";
  if (query === "") {
    return `У категорії «${label}» немає позицій.`;
  }
  if (category === "all") {
    return `За запитом «${query}» нічого не знайдено.`;
  }
  return `За запитом «${query}» у категорії «${label}» нічого не знайдено.`;
}

function createFilteredEmptyState(view: CatalogOptions): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "catalog__empty";
  const message = document.createElement("p");
  message.textContent = emptyCatalogMessage(view);
  const reset = document.createElement("button");
  reset.className = "button button--secondary";
  reset.type = "reset";
  reset.setAttribute("form", view.formId ?? "");
  reset.textContent = "Скинути фільтри";
  item.append(message, reset);
  return item;
}
