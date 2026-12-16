import { renderCatalog } from "./catalog.js";
import { filterByCategory, getComparator } from "./collection.js";
import { isAbortError } from "./errors.js";
import { formatFilterCategory, formatFoundCount } from "./format.js";
import { withTimeout } from "./latest-request.js";
const CATALOG_TIMEOUT_MS = 5000;
const LOADING_MESSAGE = "Завантаження…";
const FAILURE_MESSAGE = "Не вдалося завантажити меню. Спробуйте ще раз.";
const TIMEOUT_MESSAGE = "Час очікування вичерпано. Спробуйте ще раз.";
export async function loadCatalog(service, elements, state, signal) {
    showLoading(elements);
    try {
        const found = await service.searchItems(state.query, withTimeout(signal, CATALOG_TIMEOUT_MS));
        if (signal.aborted) {
            return { status: "aborted" };
        }
        const visible = filterByCategory(found, state.category).toSorted(getComparator(state.sort));
        const catalogEmpty = found.length === 0
            && state.query.trim() === ""
            && state.category === "all";
        showItems(elements, visible, state, catalogEmpty);
        return { status: "shown", found };
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return { status: "aborted" };
        }
        showFailure(elements, failureText(error));
        console.error(error);
        return { status: "failed" };
    }
}
function failureText(error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
        return TIMEOUT_MESSAGE;
    }
    return FAILURE_MESSAGE;
}
function showLoading(elements) {
    elements.status.textContent = LOADING_MESSAGE;
    elements.list.setAttribute("aria-busy", "true");
    elements.list.replaceChildren(createNote(LOADING_MESSAGE));
}
function showFailure(elements, message) {
    elements.status.textContent = message;
    elements.list.removeAttribute("aria-busy");
    elements.list.replaceChildren(createNote(message));
}
function showItems(elements, items, state, catalogEmpty) {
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
function createNote(message) {
    const item = document.createElement("li");
    item.className = "catalog__empty";
    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    item.append(paragraph);
    return item;
}
//# sourceMappingURL=catalog-loader.js.map