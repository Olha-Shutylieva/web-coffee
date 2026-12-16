import { renderCatalogState, type CatalogView } from "./catalog-view.js";
import { filterByCategory, getComparator } from "./collection.js";
import { isAbortError } from "./errors.js";
import { describeError, toListState } from "./load-state.js";
import type { MenuService } from "./menu-service.js";
import type { FilterState } from "./types/filter-state.js";
import type { Item } from "./types/item.js";

export type { CatalogView };

export type CatalogLoadResult =
  | { status: "shown"; found: readonly Item[] }
  | { status: "aborted" }
  | { status: "failed" };

export async function loadCatalog(
  service: MenuService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<CatalogLoadResult> {
  renderCatalogState(view, { status: "loading" }, state);
  try {
    const found = await service.searchItems(state.query, signal);
    if (signal.aborted) {
      return { status: "aborted" };
    }
    const visible = filterByCategory(found, state.category).toSorted(getComparator(state.sort));
    renderCatalogState(view, toListState(visible), state);
    return { status: "shown", found };
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return { status: "aborted" };
    }
    console.error(error);
    const info = describeError(error);
    renderCatalogState(view, {
      status: "error",
      message: info.message,
      canRetry: info.canRetry,
    }, state);
    return { status: "failed" };
  }
}
