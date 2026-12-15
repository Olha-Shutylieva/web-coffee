import { handleCatalogClick, updateFavoriteCount } from "./actions.js";
import { createCard } from "./card.js";
import { renderCatalog } from "./catalog.js";
import { applyFilters } from "./collection.js";
import { items } from "./data.js";
import { debounce } from "./debounce.js";
import { requireElement } from "./dom.js";
import { formDataToItem, itemForCard, todayIso } from "./form-data.js";
import { createRuleMap, handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit, showModelError, } from "./form-validation.js";
import { DEFAULT_STATE, readFilterState, readFilterStateFromSearch, writeFilterState } from "./filters.js";
import { formatFilterCategory, formatFoundCount } from "./format.js";
import { readCategoryValue } from "./form-fields.js";
import { itemFieldRules } from "./validators.js";
const SEARCH_DELAY_MS = 250;
const list = requireElement(".catalog__list", HTMLUListElement);
const template = requireElement("#card-template", HTMLTemplateElement);
const counter = requireElement(".favorites", HTMLParagraphElement);
const form = requireElement("#catalog-filters", HTMLFormElement);
const status = requireElement(".catalog__count", HTMLParagraphElement);
const resetSort = requireElement("[data-action='reset-sort']", HTMLButtonElement, form);
let state = readFilterStateFromSearch(window.location.search);
writeFilterState(form, state);
function updatePage() {
    const visible = applyFilters(items, state);
    renderCatalog(list, visible, template, document.baseURI, {
        query: state.query,
        category: state.category,
        categoryLabel: formatFilterCategory(state.category),
        catalogEmpty: items.length === 0,
        formId: form.id,
    });
    status.textContent = formatFoundCount(visible.length);
    updateFavoriteCount(counter, list);
    resetSort.hidden = state.sort === DEFAULT_STATE.sort;
    syncAddress(state);
}
const renderQuery = debounce(() => {
    state = readFilterState(new FormData(form));
    updatePage();
}, SEARCH_DELAY_MS);
form.addEventListener("input", (event) => {
    if (!(event.target instanceof HTMLInputElement) || event.target.name !== "query") {
        return;
    }
    renderQuery();
});
form.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) && !(target instanceof HTMLSelectElement)) {
        return;
    }
    if (target.name === "query") {
        return;
    }
    state = readFilterState(new FormData(form));
    updatePage();
});
resetSort.addEventListener("click", () => {
    const sort = form.elements.namedItem("sort");
    if (sort instanceof HTMLSelectElement) {
        sort.value = DEFAULT_STATE.sort;
    }
    state = readFilterState(new FormData(form));
    updatePage();
});
form.addEventListener("submit", (event) => {
    event.preventDefault();
    state = readFilterState(new FormData(form));
    updatePage();
});
form.addEventListener("reset", () => {
    state = { ...DEFAULT_STATE };
    updatePage();
});
list.addEventListener("click", (event) => {
    handleCatalogClick(event, list, counter);
});
updatePage();
bindItemForm();
function syncAddress(nextState) {
    const url = new URL(window.location.href);
    assignParam(url.searchParams, "query", nextState.query, DEFAULT_STATE.query);
    assignParam(url.searchParams, "category", nextState.category, DEFAULT_STATE.category);
    assignParam(url.searchParams, "sort", nextState.sort, DEFAULT_STATE.sort);
    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
        history.replaceState(null, "", next);
    }
}
function assignParam(params, key, value, fallback) {
    if (value === fallback) {
        params.delete(key);
    }
    else {
        params.set(key, value);
    }
}
function bindItemForm() {
    const itemForm = requireElement("#catalog-add", HTMLFormElement);
    const summary = requireElement("#catalog-add-errors", HTMLDivElement);
    const preview = requireElement("#catalog-add-preview", HTMLElement);
    const previewList = requireElement("#catalog-add-preview-list", HTMLUListElement);
    const previewJson = requireElement("#catalog-add-preview-json", HTMLElement);
    const options = {
        rules: createRuleMap(itemFieldRules),
        summary,
        dependents: { category: ["volume"] },
        getContext() {
            return {
                items,
                currentId: null,
                today: todayIso(),
                category: readCategoryValue(itemForm),
            };
        },
        onInvalid: hidePreview,
        onReset: hidePreview,
        onValid(current) {
            const result = formDataToItem(new FormData(current), {
                id: crypto.randomUUID(),
                image: null,
                imageAlt: "Фото позиції меню",
                sizes: [],
            });
            if (!result.ok) {
                showModelError(current, result.field);
                hidePreview();
                return;
            }
            showPreview(result.item);
        },
    };
    itemForm.noValidate = true;
    itemForm.addEventListener("input", (event) => handleFieldInput(event, options));
    itemForm.addEventListener("focusout", (event) => handleFieldBlur(event, options));
    itemForm.addEventListener("change", (event) => handleFieldChange(event, options));
    itemForm.addEventListener("submit", (event) => handleSubmit(event, options));
    itemForm.addEventListener("reset", (event) => handleReset(event, options));
    function hidePreview() {
        preview.hidden = true;
        previewList.replaceChildren();
        previewJson.textContent = "";
    }
    function showPreview(item) {
        const entry = document.createElement("li");
        entry.className = "catalog__item";
        entry.append(createCard(itemForCard(item), template, document.baseURI));
        previewList.replaceChildren(entry);
        previewJson.textContent = JSON.stringify(item, null, 2);
        preview.hidden = false;
    }
}
//# sourceMappingURL=main.js.map