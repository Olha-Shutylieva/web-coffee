import { isFormField, getFields, type FormField } from "./form-fields.js";
import { getNativeMessage } from "./messages.js";
import type { ValidationContext, Validator } from "./types/validation.js";

export interface FieldError {
  field: FormField;
  message: string;
}

export interface ValidationOptions {
  rules: ReadonlyMap<string, readonly Validator[]>;
  summary: HTMLElement;
  dependents: Readonly<Partial<Record<string, readonly string[]>>>;
  getContext: () => ValidationContext;
  onInvalid?: () => void;
  onReset?: () => void;
  onValid: (form: HTMLFormElement) => void;
  restore?: () => void;
}

export function createRuleMap(
  rules: Partial<Record<string, readonly Validator[]>>,
): ReadonlyMap<string, readonly Validator[]> {
  const map = new Map<string, readonly Validator[]>();
  for (const [name, validators] of Object.entries(rules)) {
    if (validators !== undefined) {
      map.set(name, validators);
    }
  }
  return map;
}

export function getRules(
  rules: ReadonlyMap<string, readonly Validator[]>,
  name: string,
): readonly Validator[] {
  return rules.get(name) ?? [];
}

export function validateField(
  field: FormField,
  rules: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext,
): string {
  const control = constraintControl(field);
  for (const item of groupMembers(field)) {
    item.setCustomValidity("");
  }

  const nativeMessage = getNativeMessage(control);
  if (nativeMessage !== "") {
    return nativeMessage;
  }

  for (const rule of getRules(rules, field.name)) {
    const message = rule(fieldValue(field), context);
    if (message !== "") {
      control.setCustomValidity(message);
      return message;
    }
  }
  return "";
}

export function findErrorElement(field: FormField): HTMLElement | null {
  const ids = (field.getAttribute("aria-describedby") ?? "").split(/\s+/);
  for (const id of ids) {
    if (id.endsWith("-error")) {
      const element = document.getElementById(id);
      if (element instanceof HTMLElement) {
        return element;
      }
    }
  }
  return null;
}

export function showFieldError(field: FormField, message: string): void {
  for (const item of groupMembers(field)) {
    item.setAttribute("aria-invalid", "true");
  }
  if (field.type === "radio") {
    field.closest("fieldset")?.setAttribute("aria-invalid", "true");
  }
  const error = findErrorElement(field);
  if (error !== null) {
    error.textContent = message;
  }
}

export function showModelError(form: HTMLFormElement, fieldName: string): void {
  const control = form.elements.namedItem(fieldName);
  if (!(control instanceof Element) || !isFormField(control)) {
    return;
  }
  showFieldError(control, "Значення не входить до моделі меню");
}

export function clearFieldError(field: FormField): void {
  for (const item of groupMembers(field)) {
    item.removeAttribute("aria-invalid");
    item.setCustomValidity("");
  }
  if (field.type === "radio") {
    field.closest("fieldset")?.removeAttribute("aria-invalid");
  }
  const error = findErrorElement(field);
  if (error !== null) {
    error.textContent = "";
  }
}

export function renderErrorSummary(container: HTMLElement, errors: readonly FieldError[]): void {
  container.replaceChildren();
  if (errors.length === 0) {
    container.hidden = true;
    return;
  }

  const title = document.createElement("h3");
  title.className = "form-errors__title";
  title.textContent = `У формі є помилки: ${String(errors.length)}`;

  const list = document.createElement("ul");
  list.className = "form-errors__list";
  for (const error of errors) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${error.field.id}`;
    link.textContent = `${labelOf(error.field)}: ${error.message}`;
    item.append(link);
    list.append(item);
  }

  container.append(title, list);
  container.hidden = false;
}

export function validateForm(
  form: HTMLFormElement,
  rules: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext,
  summary: HTMLElement,
): boolean {
  const errors: FieldError[] = [];
  const seen = new Set<string>();

  for (const field of getFields(form)) {
    if (!canValidate(field) || seen.has(field.name)) {
      continue;
    }
    seen.add(field.name);
    const message = validateField(field, rules, context);
    if (message === "") {
      clearFieldError(field);
    } else {
      showFieldError(field, message);
      errors.push({ field: constraintControl(field), message });
    }
  }

  renderErrorSummary(summary, errors);
  if (errors.length > 0) {
    summary.focus();
    return false;
  }
  return true;
}

export function clearFormMessages(form: HTMLFormElement, summary: HTMLElement): void {
  const seen = new Set<string>();
  for (const field of getFields(form)) {
    if (!canValidate(field) || seen.has(field.name)) {
      continue;
    }
    seen.add(field.name);
    clearFieldError(field);
  }
  renderErrorSummary(summary, []);
}

export function handleFieldInput(event: Event, options: ValidationOptions): void {
  const field = readField(event);
  if (field === null || !isTextEntry(field) || !isErrorShown(field)) {
    return;
  }
  refreshField(field, options);
  refreshDependents(field, options);
}

export function handleFieldBlur(event: Event, options: ValidationOptions): void {
  const field = readField(event);
  if (field === null || !isTextEntry(field)) {
    return;
  }
  refreshField(field, options);
  refreshDependents(field, options);
}

export function handleFieldChange(event: Event, options: ValidationOptions): void {
  const field = readField(event);
  if (field === null || !isChoice(field)) {
    return;
  }
  refreshField(field, options);
  refreshDependents(field, options);
}

export function handleSubmit(event: SubmitEvent, options: ValidationOptions): void {
  event.preventDefault();
  if (!(event.currentTarget instanceof HTMLFormElement)) {
    return;
  }
  const form = event.currentTarget;
  const valid = validateForm(form, options.rules, options.getContext(), options.summary);
  if (!valid) {
    options.onInvalid?.();
    return;
  }
  options.onValid(form);
}

export function handleReset(event: Event, options: ValidationOptions): void {
  if (!(event.currentTarget instanceof HTMLFormElement)) {
    return;
  }
  const form = event.currentTarget;
  if (options.restore) {
    event.preventDefault();
    options.restore();
    clearFormMessages(form, options.summary);
    options.onReset?.();
    return;
  }
  window.setTimeout(() => {
    clearFormMessages(form, options.summary);
    options.onReset?.();
  }, 0);
}

function constraintControl(field: FormField): FormField {
  if (field.type !== "radio") {
    return field;
  }
  return groupMembers(field).find((radio) => radio.required) ?? field;
}

function groupMembers(field: FormField): FormField[] {
  if (field.type !== "radio" || field.form === null) {
    return [field];
  }
  const group = field.form.elements.namedItem(field.name);
  if (!(group instanceof RadioNodeList)) {
    return [field];
  }
  const members: FormField[] = [];
  for (const node of group) {
    if (node instanceof HTMLInputElement) {
      members.push(node);
    }
  }
  return members;
}

function fieldValue(field: FormField): string {
  if (field.type === "radio" && field.form !== null) {
    const group = field.form.elements.namedItem(field.name);
    if (group instanceof RadioNodeList) {
      return group.value;
    }
  }
  return field.value;
}

function canValidate(field: FormField): boolean {
  return (
    field.name !== "" &&
    !field.disabled &&
    field.type !== "hidden" &&
    field.type !== "file" &&
    field.type !== "range" &&
    field.type !== "submit" &&
    field.type !== "reset" &&
    field.type !== "button"
  );
}

function readField(event: Event): FormField | null {
  if (!(event.target instanceof Element) || !isFormField(event.target)) {
    return null;
  }
  if (!(event.currentTarget instanceof HTMLFormElement)) {
    return null;
  }
  if (event.target.form !== event.currentTarget || !canValidate(event.target)) {
    return null;
  }
  return event.target;
}

function isTextEntry(field: FormField): boolean {
  if (field instanceof HTMLTextAreaElement) {
    return true;
  }
  return (
    field instanceof HTMLInputElement &&
    ["text", "search", "email", "tel", "url", "password", "number", "date"].includes(field.type)
  );
}

function isChoice(field: FormField): boolean {
  return field.type === "radio" || field.type === "checkbox" || field instanceof HTMLSelectElement;
}

function isErrorShown(field: FormField): boolean {
  return groupMembers(field).some((item) => item.getAttribute("aria-invalid") === "true");
}

function refreshField(field: FormField, options: ValidationOptions): void {
  const message = validateField(field, options.rules, options.getContext());
  if (message === "") {
    clearFieldError(field);
  } else {
    showFieldError(field, message);
  }
}

function refreshDependents(field: FormField, options: ValidationOptions): void {
  const names = options.dependents[field.name] ?? [];
  if (field.form === null) {
    return;
  }
  for (const name of names) {
    const dependent = field.form.elements.namedItem(name);
    if (dependent instanceof Element && isFormField(dependent) && isErrorShown(dependent)) {
      refreshField(dependent, options);
    }
  }
}

function labelOf(field: FormField): string {
  if (field.type === "radio") {
    const legend = field.closest("fieldset")?.querySelector("legend");
    if (legend !== null && legend !== undefined) {
      return legend.textContent.trim();
    }
  }
  const label = field.labels?.[0];
  if (label !== undefined) {
    return label.textContent.trim().replace(/\s+/g, " ");
  }
  return field.name;
}
