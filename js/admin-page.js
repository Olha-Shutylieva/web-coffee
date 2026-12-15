import { createCard } from "./card.js";
import { calculateStats, countByCategory } from "./collection.js";
import { items } from "./data.js";
import { requireElement } from "./dom.js";
import { formDataToItem, itemForCard, todayIso } from "./form-data.js";
import { readCategoryValue } from "./form-fields.js";
import { createRuleMap, handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit, showModelError, } from "./form-validation.js";
import { renderStats } from "./stats.js";
import { itemFieldRules } from "./validators.js";
const stats = requireElement(".stats", HTMLDListElement);
renderStats(stats, calculateStats(items), countByCategory(items));
const form = requireElement("#add-item", HTMLFormElement);
const summary = requireElement("#add-errors", HTMLDivElement);
const preview = requireElement("#add-preview", HTMLElement);
const previewList = requireElement("#add-preview-list", HTMLUListElement);
const previewJson = requireElement("#add-preview-json", HTMLElement);
const template = requireElement("#card-template", HTMLTemplateElement);
const options = {
    rules: createRuleMap(itemFieldRules),
    summary,
    dependents: { category: ["volume"] },
    getContext() {
        return {
            items,
            currentId: null,
            today: todayIso(),
            category: readCategoryValue(form),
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
form.noValidate = true;
form.addEventListener("input", (event) => handleFieldInput(event, options));
form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
form.addEventListener("change", (event) => handleFieldChange(event, options));
form.addEventListener("submit", (event) => handleSubmit(event, options));
form.addEventListener("reset", (event) => handleReset(event, options));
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
//# sourceMappingURL=admin-page.js.map