import { readCategoryValue } from "./form-fields.js";
import { formDataToItem, toNewItem, todayIso, type DraftItem } from "./form-data.js";
import { setPending } from "./form-state.js";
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

export interface CreateFormView {
  form: HTMLFormElement;
  summary: HTMLElement;
  status: HTMLElement;
  service: MenuService;
  onItems?: (items: readonly Item[]) => void;
}

export function bindCreateForm(view: CreateFormView): void {
  const rules = createRuleMap(itemFieldRules);
  let known: readonly Item[] = [];
  const options = {
    rules,
    summary: view.summary,
    dependents: { category: ["volume"] },
    getContext() {
      return context(known, view.form);
    },
    onInvalid() {
      return undefined;
    },
    onValid() {
      return undefined;
    },
  };

  view.form.noValidate = true;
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
  view.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const submit = submitButton(view.form);
    if (submit !== null && submit.disabled) {
      return;
    }
    if (!validateForm(view.form, rules, context(known, view.form), view.summary)) {
      return;
    }
    const parsed = formDataToItem(new FormData(view.form), {
      id: "",
      image: null,
      imageAlt: "Фото позиції меню",
      sizes: [],
    });
    if (!parsed.ok) {
      showModelError(view.form, parsed.field);
      return;
    }
    const draft = parsed.item;
    setPending(view.form, true);
    view.status.textContent = "Збереження…";
    void finish(draft);
  });

  void view.service
    .getItems()
    .then((items) => {
      known = items;
      view.onItems?.(items);
    })
    .catch((error: unknown) => {
      console.error(error);
      view.status.textContent = describeError(error).message;
    });

  async function finish(draft: DraftItem): Promise<void> {
    try {
      const items = await view.service.getItems();
      known = items;
      view.onItems?.(items);
      if (!validateForm(view.form, rules, context(items, view.form), view.summary)) {
        view.status.textContent = "";
        return;
      }
      const parsed = formDataToItem(new FormData(view.form), {
        id: "",
        image: draft.image,
        imageAlt: draft.imageAlt,
        sizes: draft.sizes,
      });
      if (!parsed.ok) {
        showModelError(view.form, parsed.field);
        view.status.textContent = "";
        return;
      }
      const created = await view.service.createItem(toNewItem(parsed.item, "logo.svg"));
      const params = new URLSearchParams();
      params.set("id", created.id);
      params.set("notice", "created");
      assignPage("details.html", params);
    } catch (error) {
      console.error(error);
      view.status.textContent = describeError(error).message;
    } finally {
      setPending(view.form, false);
    }
  }
}

function context(items: readonly Item[], form: HTMLFormElement) {
  return {
    items,
    currentId: null,
    today: todayIso(),
    category: readCategoryValue(form),
  };
}

function submitButton(form: HTMLFormElement): HTMLButtonElement | null {
  const button = form.querySelector('button[type="submit"]');
  return button instanceof HTMLButtonElement ? button : null;
}
