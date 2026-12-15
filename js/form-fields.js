import { isCategory } from "./guards.js";
export function isFormField(element) {
    return element instanceof HTMLInputElement
        || element instanceof HTMLSelectElement
        || element instanceof HTMLTextAreaElement;
}
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
export function readCategoryValue(form) {
    const field = form.elements.namedItem("category");
    if (!(field instanceof HTMLSelectElement) || !isCategory(field.value)) {
        return "";
    }
    return field.value;
}
//# sourceMappingURL=form-fields.js.map