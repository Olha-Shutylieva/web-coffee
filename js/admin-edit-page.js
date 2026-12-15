import { createCard } from "./card.js";
import { lookupItem } from "./collection.js";
import { items } from "./data.js";
import { readItemId } from "./details.js";
import { requireElement } from "./dom.js";
import { fillForm, formDataToItem, itemForCard, todayIso } from "./form-data.js";
import { readCategoryValue } from "./form-fields.js";
import { createRuleMap, handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit, showModelError, } from "./form-validation.js";
import { itemFieldRules } from "./validators.js";
const form = requireElement("#edit-item", HTMLFormElement);
const summary = requireElement("#edit-errors", HTMLDivElement);
const preview = requireElement("#edit-preview", HTMLElement);
const previewList = requireElement("#edit-preview-list", HTMLUListElement);
const previewJson = requireElement("#edit-preview-json", HTMLElement);
const template = requireElement("#card-template", HTMLTemplateElement);
const heading = requireElement("#edit-title", HTMLHeadingElement);
const crumb = requireElement("#crumb-current", HTMLAnchorElement);
const missing = requireElement("#edit-missing", HTMLParagraphElement);
const currentImage = requireElement("#current-image", HTMLParagraphElement);
const result = lookupItem(items, readItemId(window.location.search));
if (result.status === "not-found") {
    form.hidden = true;
    preview.hidden = true;
    missing.hidden = false;
    heading.textContent = "Позицію не знайдено";
    crumb.textContent = "Позицію не знайдено";
    document.title = "Позицію не знайдено – Кав'ярня";
}
else {
    const item = result.item;
    heading.textContent = `Редагування: ${item.title}`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = `Редагування: ${item.title} – Кав'ярня`;
    fillForm(form, item);
    currentImage.hidden = false;
    currentImage.textContent = `Поточне зображення: images/${item.image}. Новий файл можна обрати нижче.`;
    const options = {
        rules: createRuleMap(itemFieldRules),
        summary,
        dependents: { category: ["volume"] },
        getContext() {
            return {
                items,
                currentId: item.id,
                today: todayIso(),
                category: readCategoryValue(form),
            };
        },
        restore() {
            fillForm(form, item);
            const image = form.elements.namedItem("image");
            if (image instanceof HTMLInputElement) {
                image.value = "";
            }
        },
        onInvalid: hidePreview,
        onReset: hidePreview,
        onValid(current) {
            const parsed = formDataToItem(new FormData(current), {
                id: item.id,
                image: item.image,
                imageAlt: item.imageAlt,
                sizes: item.sizes,
            });
            if (!parsed.ok) {
                showModelError(current, parsed.field);
                hidePreview();
                return;
            }
            showPreview(parsed.item);
        },
    };
    form.noValidate = true;
    form.addEventListener("input", (event) => handleFieldInput(event, options));
    form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
    form.addEventListener("change", (event) => handleFieldChange(event, options));
    form.addEventListener("submit", (event) => handleSubmit(event, options));
    form.addEventListener("reset", (event) => handleReset(event, options));
}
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
//# sourceMappingURL=admin-edit-page.js.map