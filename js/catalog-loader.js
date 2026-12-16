import { renderCatalogState } from "./catalog-view.js";
import { filterByCategory, getComparator } from "./collection.js";
import { isAbortError } from "./errors.js";
import { describeError, toListState } from "./load-state.js";
export async function loadCatalog(service, view, state, signal) {
    renderCatalogState(view, { status: "loading" }, state);
    try {
        const found = await service.searchItems(state.query, signal);
        if (signal.aborted) {
            return { status: "aborted" };
        }
        const visible = filterByCategory(found, state.category).toSorted(getComparator(state.sort));
        renderCatalogState(view, toListState(visible), state);
        return { status: "shown", found };
    }
    catch (error) {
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
//# sourceMappingURL=catalog-loader.js.map