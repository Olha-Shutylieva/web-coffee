import { readCatalogQuery } from "./catalog-query.js";
import { DEFAULT_QUERY, type CatalogQuery } from "./types/catalog-query.js";
import { loadCatalog, type CatalogView } from "./catalog-loader.js";
import { renderCatalogState } from "./catalog-view.js";
import { debounce } from "./debounce.js";
import { fillFilterForm, readQueryFromForm } from "./filter-form.js";
import { createLatestRequest } from "./latest-request.js";
import { toListState } from "./load-state.js";
import type { MenuService } from "./menu-service.js";
import { updateWithTransition } from "./motion.js";
import { showPageNotice } from "./notice.js";
import { readLinkTarget, renderPagination } from "./pagination-view.js";

const SEARCH_DELAY_MS = 250;

export interface CatalogPage {
  list: HTMLElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  empty: HTMLElement;
  emptyMessage: HTMLElement;
  emptyReset: HTMLButtonElement;
  error: HTMLElement;
  errorMessage: HTMLElement;
  retry: HTMLButtonElement;
  form: HTMLFormElement;
  resetSort: HTMLButtonElement;
  pagination: HTMLElement;
  heading: HTMLElement;
  notice: HTMLElement;
  pageHref: string;
  onShown: () => void;
}

export function startCatalog(service: MenuService, page: CatalogPage): void {
  showPageNotice(page.notice);
  const catalog: CatalogView = {
    list: page.list,
    template: page.template,
    status: page.status,
    empty: page.empty,
    emptyMessage: page.emptyMessage,
    emptyReset: page.emptyReset,
    error: page.error,
    errorMessage: page.errorMessage,
    retry: page.retry,
    pageHref: page.pageHref,
    formId: page.form.id,
  };
  let state = readCatalogQuery(new URLSearchParams(window.location.search));
  let requestId = 0;
  let firstRender = true;
  const nextSignal = createLatestRequest();
  applyForm(page, state);
  if (!catalogAddressMatches(state)) {
    writeAddress(state, "replace");
  }

  const applyQuery = debounce(() => {
    commit(readQueryFromForm(page.form), "replace");
  }, SEARCH_DELAY_MS);

  page.form.addEventListener("input", (event) => {
    if (!(event.target instanceof HTMLInputElement) || event.target.name !== "query") {
      return;
    }
    applyQuery();
  });

  page.form.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) && !(target instanceof HTMLSelectElement)) {
      return;
    }
    if (target.name === "query") {
      return;
    }
    commit(readQueryFromForm(page.form), "push");
  });

  page.form.addEventListener("submit", (event) => {
    event.preventDefault();
    commit(readQueryFromForm(page.form), "replace");
  });

  page.form.addEventListener("reset", () => {
    commit({ ...DEFAULT_QUERY }, "push");
  });

  page.resetSort.addEventListener("click", () => {
    const sort = page.form.elements.namedItem("sort");
    if (sort instanceof HTMLSelectElement) {
      sort.value = DEFAULT_QUERY.sort;
    }
    commit(readQueryFromForm(page.form), "push");
  });

  page.retry.addEventListener("click", () => {
    void render(state);
  });

  page.pagination.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const link = event.target.closest("a");
    if (!(link instanceof HTMLAnchorElement) || !page.pagination.contains(link)) {
      return;
    }
    if (isModifiedClick(event)) {
      return;
    }
    event.preventDefault();
    const pageNumber = readLinkTarget(link);
    if (pageNumber === null) {
      return;
    }
    commit({ ...state, page: pageNumber }, "push", true);
  });

  window.addEventListener("popstate", () => {
    state = readCatalogQuery(new URLSearchParams(window.location.search));
    applyForm(page, state);
    void render(state);
  });

  void render(state);

  function commit(next: CatalogQuery, mode: "push" | "replace", focusHeading = false): void {
    if (sameQuery(state, next)) {
      if (focusHeading) {
        page.heading.focus();
      }
      return;
    }
    state = next;
    applyForm(page, state);
    writeAddress(state, mode);
    if (focusHeading) {
      page.heading.focus();
    }
    void render(state);
  }

  async function render(query: CatalogQuery): Promise<void> {
    const id = ++requestId;
    page.pagination.hidden = true;
    const result = await loadCatalog(service, catalog, query, nextSignal());
    if (id !== requestId || result.status === "aborted") {
      return;
    }
    if (result.status === "failed") {
      const showError = (): void => {
        if (id !== requestId) {
          return;
        }
        renderCatalogState(
          catalog,
          {
            status: "error",
            message: result.message,
            canRetry: result.canRetry,
          },
          query,
        );
      };
      if (firstRender) {
        firstRender = false;
        showError();
      } else {
        await updateWithTransition(showError);
      }
      return;
    }
    let shown = query;
    if (result.page.page !== query.page) {
      shown = { ...query, page: result.page.page };
      state = shown;
      writeAddress(shown, "replace");
    }
    const showCatalog = (): void => {
      if (id !== requestId) {
        return;
      }
      renderCatalogState(catalog, toListState(result.page.data), shown, result.page.total);
      renderPagination(page.pagination, shown.page, result.page.pages, (pageNumber) =>
        hrefFor(shown, pageNumber),
      );
      page.onShown();
    };
    if (firstRender) {
      firstRender = false;
      showCatalog();
    } else {
      await updateWithTransition(showCatalog);
    }
  }
}

function applyForm(page: CatalogPage, query: CatalogQuery): void {
  fillFilterForm(page.form, query);
  page.resetSort.hidden = query.sort === DEFAULT_QUERY.sort;
  const headerSearch = document.querySelector("#search");
  if (headerSearch instanceof HTMLInputElement && document.activeElement !== headerSearch) {
    headerSearch.value = query.query;
  }
}

function writeAddress(query: CatalogQuery, mode: "push" | "replace"): void {
  const url = new URL(window.location.href);
  setCatalogParams(url.searchParams, query);
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) {
    return;
  }
  if (mode === "push") {
    history.pushState(null, "", next);
  } else {
    history.replaceState(null, "", next);
  }
}

function catalogAddressMatches(query: CatalogQuery): boolean {
  const current = new URLSearchParams(window.location.search);
  const expected = new URLSearchParams(current);
  setCatalogParams(expected, query);
  return current.toString() === expected.toString();
}

function setCatalogParams(params: URLSearchParams, query: CatalogQuery): void {
  assignParam(params, "q", query.query, DEFAULT_QUERY.query);
  assignParam(params, "category", query.category, DEFAULT_QUERY.category);
  assignParam(params, "sort", query.sort, DEFAULT_QUERY.sort);
  if (query.page === DEFAULT_QUERY.page) {
    params.delete("page");
  } else {
    params.set("page", String(query.page));
  }
}

function assignParam(params: URLSearchParams, key: string, value: string, fallback: string): void {
  if (value === fallback) {
    params.delete(key);
  } else {
    params.set(key, value);
  }
}

function hrefFor(query: CatalogQuery, pageNumber: number): string {
  const params = new URLSearchParams(window.location.search);
  params.delete("notice");
  setCatalogParams(params, { ...query, page: pageNumber });
  const search = params.toString();
  return search === "" ? "index.html" : `index.html?${search}`;
}

function sameQuery(left: CatalogQuery, right: CatalogQuery): boolean {
  return (
    left.query === right.query &&
    left.category === right.category &&
    left.sort === right.sort &&
    left.page === right.page
  );
}

function isModifiedClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}
