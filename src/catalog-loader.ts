import { renderCatalogState, type CatalogView } from "./catalog-view.js";
import { isAbortError } from "./errors.js";
import { describeError, toListState } from "./load-state.js";
import type { MenuService } from "./menu-service.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { Item } from "./types/item.js";

export type { CatalogView };

export type CatalogLoadResult =
  | { status: "shown"; page: Page<Item> }
  | { status: "aborted" }
  | { status: "failed" };

export async function loadCatalog(
  service: MenuService,
  view: CatalogView,
  state: CatalogQuery,
  signal: AbortSignal,
): Promise<CatalogLoadResult> {
  renderCatalogState(view, { status: "loading" }, state);
  try {
    const page = await service.getPage(state, signal);
    if (signal.aborted) {
      return { status: "aborted" };
    }
    renderCatalogState(view, toListState(page.data), state, page.total);
    return { status: "shown", page };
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
