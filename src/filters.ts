import { readText } from "./form-values.js";
import { isCategoryFilter, isSortKey } from "./guards.js";
import { DEFAULT_STATE, type FilterState } from "./types/filter-state.js";

export { DEFAULT_STATE };

const QUERY_MAX = 80;

export function readFilterState(data: FormData): FilterState {
  const category = readText(data, "category");
  const sort = readText(data, "sort");
  return {
    query: readText(data, "query"),
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
  };
}

export function readFilterStateFromSearch(search: string): FilterState {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const query = params.get("query");
  const category = params.get("category");
  const sort = params.get("sort");
  return {
    query: query === null ? DEFAULT_STATE.query : query.slice(0, QUERY_MAX),
    category: category !== null && isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    sort: sort !== null && isSortKey(sort) ? sort : DEFAULT_STATE.sort,
  };
}

export function writeFilterState(form: HTMLFormElement, state: FilterState): void {
  const query = form.elements.namedItem("query");
  if (query instanceof HTMLInputElement) {
    query.value = state.query;
  }

  selectCategory(form.elements.namedItem("category"), state.category);

  const sort = form.elements.namedItem("sort");
  if (sort instanceof HTMLSelectElement) {
    sort.value = state.sort;
  }
}

function selectCategory(control: RadioNodeList | Element | null, category: string): void {
  if (control instanceof RadioNodeList) {
    for (const radio of control) {
      if (radio instanceof HTMLInputElement) {
        radio.checked = radio.value === category;
      }
    }
    return;
  }
  if (control instanceof HTMLInputElement) {
    control.checked = control.value === category;
  }
}
