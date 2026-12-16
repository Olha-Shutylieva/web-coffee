import { emptyCatalogMessage, renderCatalog } from "./catalog.js";
import { formatFilterCategory, formatFoundCount } from "./format.js";
import type { LoadState } from "./load-state.js";
import type { FilterState } from "./types/filter-state.js";
import type { Item } from "./types/item.js";

const SKELETON_COUNT = 6;
const LOADING_MESSAGE = "Завантаження…";

export interface CatalogView {
  list: HTMLElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  empty: HTMLElement;
  emptyMessage: HTMLElement;
  emptyReset: HTMLButtonElement;
  error: HTMLElement;
  errorMessage: HTMLElement;
  retry: HTMLButtonElement;
  pageHref: string;
  formId: string;
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<readonly Item[]>,
  filter: FilterState,
  total = 0,
): void {
  switch (state.status) {
    case "loading":
      showLoading(view);
      break;
    case "success":
      showSuccess(view, state.data, filter, total);
      break;
    case "empty":
      showEmpty(view, filter);
      break;
    case "error":
      showError(view, state.message, state.canRetry);
      break;
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан каталогу ${String(unreachable)}`);
    }
  }
}

function showLoading(view: CatalogView): void {
  view.empty.hidden = true;
  view.error.hidden = true;
  view.list.hidden = false;
  view.list.setAttribute("aria-busy", "true");
  view.status.textContent = LOADING_MESSAGE;
  view.list.replaceChildren(...Array.from({ length: SKELETON_COUNT }, () => createSkeleton()));
}

function showSuccess(
  view: CatalogView,
  items: readonly Item[],
  filter: FilterState,
  total: number,
): void {
  view.empty.hidden = true;
  view.error.hidden = true;
  view.list.hidden = false;
  view.list.removeAttribute("aria-busy");
  renderCatalog(view.list, items, view.template, view.pageHref, {
    query: filter.query,
    category: filter.category,
    categoryLabel: formatFilterCategory(filter.category),
    catalogEmpty: false,
    formId: view.formId,
  });
  view.status.textContent = formatFoundCount(total);
}

function showEmpty(view: CatalogView, filter: FilterState): void {
  const catalogEmpty = filter.query.trim() === "" && filter.category === "all";
  view.list.replaceChildren();
  view.list.hidden = true;
  view.list.removeAttribute("aria-busy");
  view.error.hidden = true;
  view.emptyMessage.textContent = emptyCatalogMessage({
    query: filter.query,
    category: filter.category,
    categoryLabel: formatFilterCategory(filter.category),
    catalogEmpty,
    formId: view.formId,
  });
  view.emptyReset.hidden = catalogEmpty;
  view.empty.hidden = false;
  view.status.textContent = view.emptyMessage.textContent;
}

function showError(view: CatalogView, message: string, canRetry: boolean): void {
  view.list.replaceChildren();
  view.list.hidden = true;
  view.list.removeAttribute("aria-busy");
  view.empty.hidden = true;
  view.errorMessage.textContent = message;
  view.retry.hidden = !canRetry;
  view.error.hidden = false;
  view.status.textContent = "";
}

function createSkeleton(): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "catalog__item";

  const card = document.createElement("article");
  card.className = "card card--skeleton";
  card.setAttribute("aria-hidden", "true");

  const title = document.createElement("p");
  title.className = "card__title";
  const titleBar = document.createElement("span");
  titleBar.className = "skeleton skeleton--title";
  title.append(titleBar);

  const media = document.createElement("p");
  media.className = "card__media skeleton";

  const description = document.createElement("p");
  description.className = "card__description";
  const textBar = document.createElement("span");
  textBar.className = "skeleton skeleton--text";
  description.append(textBar);

  const footer = document.createElement("div");
  footer.className = "card__footer";
  const priceBar = document.createElement("span");
  priceBar.className = "skeleton skeleton--price";
  footer.append(priceBar);

  card.append(title, media, description, footer);
  item.append(card);
  return item;
}
