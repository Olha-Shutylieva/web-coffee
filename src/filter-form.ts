import { writeFilterState } from "./filters.js";
import { readText } from "./form-values.js";
import { isCategoryFilter, isSortKey } from "./guards.js";
import { DEFAULT_QUERY, type CatalogQuery } from "./types/catalog-query.js";

export function readQueryFromForm(form: HTMLFormElement): CatalogQuery {
  const data = new FormData(form);
  const category = readText(data, "category");
  const sort = readText(data, "sort");
  return {
    query: readText(data, "query"),
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: DEFAULT_QUERY.page,
  };
}

export function fillFilterForm(form: HTMLFormElement, query: CatalogQuery): void {
  writeFilterState(form, query);
}
