import { requireElement } from "./dom.js";
import {
  createRuleMap,
  handleFieldBlur,
  handleFieldChange,
  handleFieldInput,
  handleReset,
  handleSubmit,
} from "./form-validation.js";
import { reviewFieldRules } from "./validators.js";

export function bindReviewForm(): void {
  const form = requireElement("#review-form", HTMLFormElement);
  const summary = requireElement("#review-errors", HTMLDivElement);
  const status = requireElement("#review-status", HTMLParagraphElement);

  let keepStatus = false;

  const options = {
    rules: createRuleMap(reviewFieldRules),
    summary,
    dependents: {},
    getContext() {
      return {
        items: [],
        currentId: null,
        today: "",
        category: "" as const,
      };
    },
    onInvalid() {
      status.textContent = "";
    },
    onReset() {
      if (keepStatus) {
        keepStatus = false;
        return;
      }
      status.textContent = "";
    },
    onValid(current: HTMLFormElement) {
      keepStatus = true;
      current.reset();
      status.textContent = "Дякуємо, відгук прийнято.";
    },
  };

  form.noValidate = true;
  form.addEventListener("input", (event) => {
    handleFieldInput(event, options);
  });
  form.addEventListener("focusout", (event) => {
    handleFieldBlur(event, options);
  });
  form.addEventListener("change", (event) => {
    handleFieldChange(event, options);
  });
  form.addEventListener("submit", (event) => {
    handleSubmit(event, options);
  });
  form.addEventListener("reset", (event) => {
    handleReset(event, options);
  });
}
