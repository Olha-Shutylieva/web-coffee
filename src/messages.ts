import { isFormField, type FormField } from "./form-fields.js";

const VALIDITY_FLAGS = [
  "valueMissing",
  "typeMismatch",
  "patternMismatch",
  "tooShort",
  "tooLong",
  "rangeUnderflow",
  "rangeOverflow",
  "stepMismatch",
  "badInput",
] as const;

type ValidityFlag = (typeof VALIDITY_FLAGS)[number];

export function getNativeMessage(field: FormField): string {
  const failed = VALIDITY_FLAGS.find((flag) => field.validity[flag]);
  return failed === undefined ? "" : messageFor(failed, field);
}

function messageFor(flag: ValidityFlag, field: FormField): string {
  switch (flag) {
    case "valueMissing":
      return missingMessage(field);
    case "typeMismatch":
      return field.type === "email"
        ? "Введіть адресу у форматі name@example.com"
        : "Введіть значення у правильному форматі";
    case "patternMismatch":
      return field.dataset.patternMessage
        || "Введіть значення у правильному форматі";
    case "tooShort":
      return `Введіть щонайменше ${minLengthOf(field)} символів`;
    case "tooLong":
      return `Введіть не більше ${maxLengthOf(field)} символів`;
    case "rangeUnderflow":
      return rangeMessage(field, "min");
    case "rangeOverflow":
      return rangeMessage(field, "max");
    case "stepMismatch":
      return `Вкажіть значення з кроком ${stepOf(field)}`;
    case "badInput":
      return "Введіть число";
    default: {
      const unreachable: never = flag;
      return String(unreachable);
    }
  }
}

function missingMessage(field: FormField): string {
  if (field.dataset.valueMissing) {
    return field.dataset.valueMissing;
  }
  if (field.type === "radio" && field.form !== null) {
    const group = field.form.elements.namedItem(field.name);
    if (group instanceof RadioNodeList) {
      for (const radio of group) {
        if (radio instanceof HTMLInputElement && radio.dataset.valueMissing) {
          return radio.dataset.valueMissing;
        }
      }
    }
  }
  return "Заповніть це поле";
}

function rangeMessage(field: FormField, edge: "min" | "max"): string {
  if (!(field instanceof HTMLInputElement)) {
    return edge === "min"
      ? "Значення має бути не менше допустимого"
      : "Значення має бути не більше допустимого";
  }
  if (field.name === "price") {
    return `Вкажіть ціну від ${field.min} до ${field.max} грн`;
  }
  if (field.type === "date") {
    return edge === "min"
      ? `Дата має бути не раніше ${field.min}`
      : `Дата має бути не пізніше ${field.max}`;
  }
  return edge === "min"
    ? `Значення має бути не менше ${field.min}`
    : `Значення має бути не більше ${field.max}`;
}

function minLengthOf(field: FormField): number {
  return field instanceof HTMLSelectElement ? 0 : field.minLength;
}

function maxLengthOf(field: FormField): number {
  return field instanceof HTMLSelectElement ? 0 : field.maxLength;
}

function stepOf(field: FormField): string {
  return field instanceof HTMLInputElement ? field.step : "";
}
