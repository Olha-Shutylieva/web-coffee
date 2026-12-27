import { normalize } from "./collection.js";
import type { Category, NewItem } from "./types/item.js";
import type { ValidationContext, Validator } from "./types/validation.js";

function collapsed(value: string): string {
  return normalize(value).replace(/\s+/g, " ");
}

function requiresVolume(category: Category | ""): boolean {
  return category === "coffee" || category === "tea" || category === "seasonal";
}

export function trimmedLength(min: number, max: number): Validator {
  return (value: string): string => {
    const trimmed = value.trim();
    if (trimmed === "" && value !== "") {
      return "Введіть текст, а не лише пробіли";
    }
    if (trimmed.length < min) {
      return `Введіть щонайменше ${String(min)} символів`;
    }
    if (trimmed.length > max) {
      return `Введіть не більше ${String(max)} символів`;
    }
    return "";
  };
}

export function optionalTrimmedLength(min: number, max: number): Validator {
  return (value: string, context: ValidationContext): string => {
    if (value.trim() === "") {
      return value === "" ? "" : "Введіть текст, а не лише пробіли";
    }
    return trimmedLength(min, max)(value, context);
  };
}

export function validateTitleUnique(value: string, context: ValidationContext): string {
  const needle = collapsed(value);
  if (needle === "") {
    return "";
  }
  const duplicate = context.items.some(
    (item) => item.id !== context.currentId && collapsed(item.title) === needle,
  );
  return duplicate ? "Позиція з такою назвою вже є в каталозі" : "";
}

export function validateNotInFuture(value: string, context: ValidationContext): string {
  return value !== "" && value > context.today ? "Дата додавання не може бути в майбутньому" : "";
}

export function validateVolumeForCategory(value: string, context: ValidationContext): string {
  const volume = value.trim();
  if (requiresVolume(context.category) && volume === "") {
    return "Вкажіть об'єм для кави, чаю або сезонного напою";
  }
  if (context.category === "dessert" && volume !== "") {
    return "Для десерту об'єм має бути порожнім";
  }
  return "";
}

export function validateRatingChosen(value: string): string {
  return value === "" ? "Оберіть оцінку" : "";
}

export const itemFieldRules = {
  title: [trimmedLength(2, 80), validateTitleUnique],
  description: [trimmedLength(1, 300)],
  addedAt: [validateNotInFuture],
  volume: [validateVolumeForCategory],
} satisfies Partial<Record<keyof NewItem, readonly Validator[]>>;

export const reviewFieldRules = {
  authorName: [optionalTrimmedLength(2, 80)],
  comment: [optionalTrimmedLength(10, 500)],
  rating: [validateRatingChosen],
} satisfies Record<"authorName" | "comment" | "rating", readonly Validator[]>;
