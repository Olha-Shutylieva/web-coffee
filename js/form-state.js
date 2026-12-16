import { fillForm } from "./form-data.js";
export function setPending(form, pending) {
    if (pending) {
        form.setAttribute("aria-busy", "true");
    }
    else {
        form.removeAttribute("aria-busy");
    }
    for (const element of form.elements) {
        if (element instanceof HTMLButtonElement) {
            element.disabled = pending;
        }
    }
}
export function fillItemForm(form, item) {
    fillForm(form, item);
}
//# sourceMappingURL=form-state.js.map