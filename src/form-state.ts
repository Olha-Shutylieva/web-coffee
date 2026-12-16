import { fillForm } from "./form-data.js";
import type { Item } from "./types/item.js";

export function setPending(form: HTMLFormElement, pending: boolean): void {
  if (pending) {
    form.setAttribute("aria-busy", "true");
  } else {
    form.removeAttribute("aria-busy");
  }
  for (const element of form.elements) {
    if (element instanceof HTMLButtonElement) {
      element.disabled = pending;
    }
  }
}

export function fillItemForm(form: HTMLFormElement, item: Item): void {
  fillForm(form, item);
}
