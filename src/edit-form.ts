import { readItemId } from "./details.js";
import { diffItem, isEmptyPatch } from "./item-diff.js";
import { NotFoundError } from "./errors.js";
import { readCategoryValue } from "./form-fields.js";
import { formDataToItem, toNewItem, todayIso } from "./form-data.js";
import { fillItemForm, setPending } from "./form-state.js";
import {
  createRuleMap,
  handleFieldBlur,
  handleFieldChange,
  handleFieldInput,
  handleReset,
  showModelError,
  validateForm,
} from "./form-validation.js";
import { describeError } from "./load-state.js";
import type { MenuService } from "./menu-service.js";
import { assignPage } from "./page-url.js";
import type { Item } from "./types/item.js";
import { itemFieldRules } from "./validators.js";

export interface EditFormView {
  service: MenuService;
  form: HTMLFormElement;
  summary: HTMLElement;
  status: HTMLElement;
  missing: HTMLElement;
  heading: HTMLElement;
  crumb: HTMLElement;
  currentImage: HTMLElement;
  retry: HTMLButtonElement;
  deleteButton: HTMLButtonElement;
  dialog: HTMLDialogElement;
}

export function bindEditForm(view: EditFormView): void {
  const rules = createRuleMap(itemFieldRules);
  let known: readonly Item[] = [];
  let original: Item | null = null;
  const itemId = readItemId(window.location.search);

  view.form.hidden = true;
  view.missing.hidden = true;
  view.retry.hidden = true;
  view.form.noValidate = true;

  view.retry.addEventListener("click", () => {
    void load();
  });
  view.deleteButton.addEventListener("click", () => {
    if (view.deleteButton.disabled || original === null) {
      return;
    }
    view.dialog.showModal();
  });
  view.dialog.addEventListener("close", () => {
    if (view.dialog.returnValue === "confirm" && original !== null) {
      void removeItem(original);
    }
  });
  view.form.addEventListener("submit", (event) => {
    event.preventDefault();
    save();
  });
  bindFields(
    view,
    rules,
    () => known,
    () => original,
  );

  if (itemId === null) {
    showMissing(view);
    return;
  }
  void load();

  function save(): void {
    const current = original;
    if (current === null) {
      return;
    }
    const submit = submitButton(view.form);
    if (submit !== null && submit.disabled) {
      return;
    }
    if (!validateForm(view.form, rules, context(known, view.form, current.id), view.summary)) {
      return;
    }
    const parsed = readEdited(view.form, current);
    if (parsed === null) {
      return;
    }
    const patch = diffItem(current, parsed);
    if (isEmptyPatch(patch)) {
      view.status.textContent = "Змін немає";
      return;
    }
    setPending(view.form, true);
    view.status.textContent = "Збереження…";
    void finish(current, patch);
  }

  async function finish(current: Item, patch: ReturnType<typeof diffItem>): Promise<void> {
    try {
      const updated = await view.service.updateItem(current.id, patch);
      original = updated;
      fillItemForm(view.form, updated);
      showLoaded(view, updated);
      view.status.textContent = "Зміни збережено";
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundError) {
        showMissing(view);
      }
      view.status.textContent = describeError(error).message;
    } finally {
      setPending(view.form, false);
    }
  }

  async function removeItem(current: Item): Promise<void> {
    setPending(view.form, true);
    view.status.textContent = "Видалення…";
    try {
      await view.service.deleteItem(current.id);
      const params = new URLSearchParams();
      params.set("notice", "deleted");
      assignPage("index.html", params);
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundError) {
        showMissing(view);
      }
      view.status.textContent = describeError(error).message;
      setPending(view.form, false);
    }
  }

  async function load(): Promise<void> {
    if (itemId === null) {
      showMissing(view);
      return;
    }
    view.status.textContent = "Завантаження…";
    view.retry.hidden = true;
    try {
      const [item, items] = await Promise.all([
        view.service.getItem(itemId),
        view.service.getItems(),
      ]);
      original = item;
      known = items;
      fillItemForm(view.form, item);
      showLoaded(view, item);
      view.status.textContent = "";
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundError) {
        showMissing(view);
        return;
      }
      const info = describeError(error);
      view.form.hidden = true;
      view.status.textContent = info.message;
      view.retry.hidden = !info.canRetry;
    }
  }
}

function bindFields(
  view: EditFormView,
  rules: ReturnType<typeof createRuleMap>,
  items: () => readonly Item[],
  current: () => Item | null,
): void {
  const options = {
    rules,
    summary: view.summary,
    dependents: { category: ["volume"] },
    getContext() {
      return context(items(), view.form, current()?.id ?? "");
    },
    restore() {
      const item = current();
      if (item === null) {
        return;
      }
      fillItemForm(view.form, item);
      const image = view.form.elements.namedItem("image");
      if (image instanceof HTMLInputElement) {
        image.value = "";
      }
    },
    onInvalid() {
      return undefined;
    },
    onValid() {
      return undefined;
    },
  };
  view.form.addEventListener("input", (event) => {
    handleFieldInput(event, options);
  });
  view.form.addEventListener("focusout", (event) => {
    handleFieldBlur(event, options);
  });
  view.form.addEventListener("change", (event) => {
    handleFieldChange(event, options);
  });
  view.form.addEventListener("reset", (event) => {
    handleReset(event, options);
  });
}

function readEdited(form: HTMLFormElement, item: Item) {
  const parsed = formDataToItem(new FormData(form), {
    id: item.id,
    image: item.image,
    imageAlt: item.imageAlt,
    sizes: item.sizes,
  });
  if (!parsed.ok) {
    showModelError(form, parsed.field);
    return null;
  }
  return toNewItem(parsed.item, item.image);
}

function context(items: readonly Item[], form: HTMLFormElement, currentId: string) {
  return {
    items,
    currentId,
    today: todayIso(),
    category: readCategoryValue(form),
  };
}

function showLoaded(view: EditFormView, item: Item): void {
  view.form.hidden = false;
  view.missing.hidden = true;
  view.retry.hidden = true;
  view.currentImage.hidden = false;
  view.currentImage.textContent = `Поточне зображення: images/${item.image}. Новий файл можна обрати нижче.`;
  view.heading.textContent = `Редагування: ${item.title}`;
  view.crumb.textContent = `Редагування: ${item.title}`;
  document.title = `Редагування: ${item.title} – Кав'ярня`;
}

function showMissing(view: EditFormView): void {
  view.form.hidden = true;
  view.missing.hidden = false;
  view.retry.hidden = true;
  view.currentImage.hidden = true;
  view.heading.textContent = "Позицію не знайдено";
  view.crumb.textContent = "Позицію не знайдено";
  document.title = "Позицію не знайдено – Кав'ярня";
  view.status.textContent = "";
}

function submitButton(form: HTMLFormElement): HTMLButtonElement | null {
  const button = form.querySelector('button[type="submit"]');
  return button instanceof HTMLButtonElement ? button : null;
}
