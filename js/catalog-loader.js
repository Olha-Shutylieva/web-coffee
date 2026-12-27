import { renderCatalogState } from "./catalog-view.js";
import { isAbortError } from "./errors.js";
import { describeError } from "./load-state.js";
export async function loadCatalog(service, view, state, signal) {
    renderCatalogState(view, { status: "loading" }, state);
    try {
        const page = await service.getPage(state, signal);
        if (signal.aborted) {
            return { status: "aborted" };
        }
        return { status: "shown", page };
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return { status: "aborted" };
        }
        console.error(error);
        const info = describeError(error);
        return { status: "failed", message: info.message, canRetry: info.canRetry };
    }
}
//# sourceMappingURL=catalog-loader.js.map