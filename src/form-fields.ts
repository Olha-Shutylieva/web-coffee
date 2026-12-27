import { isCategory } from "./guards.js";
import type { Category } from "./types/item.js";

export type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function isFormField(element: Element): element is FormField {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}

export function readCategoryValue(form: HTMLFormElement): Category | "" {
  const field = form.elements.namedItem("category");
  if (!(field instanceof HTMLSelectElement) || !isCategory(field.value)) {
    return "";
  }
  return field.value;
}
