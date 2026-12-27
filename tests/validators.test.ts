import { describe, expect, it } from "vitest";
import {
  optionalTrimmedLength,
  trimmedLength,
  validateNotInFuture,
  validateRatingChosen,
  validateTitleUnique,
  validateVolumeForCategory,
} from "../src/validators.js";
import { sampleContext, sampleItem } from "./helpers.js";

describe("правила валідації", () => {
  it.each([
    { value: "Ес", expected: "" },
    { value: "Е", expected: "Введіть щонайменше 2 символів" },
    { value: "   ", expected: "Введіть текст, а не лише пробіли" },
  ])("перевіряє довжину назви «$value»", ({ value, expected }) => {
    expect(trimmedLength(2, 80)(value, sampleContext())).toBe(expected);
  });

  it("дозволяє порожнє необов'язкове поле", () => {
    expect(optionalTrimmedLength(2, 80)("", sampleContext())).toBe("");
  });

  it("відхиляє повтор назви без урахування регістру", () => {
    expect(validateTitleUnique("  еспресо ", sampleContext())).toBe(
      "Позиція з такою назвою вже є в каталозі",
    );
  });

  it("дозволяє ту саму назву під час редагування поточної позиції", () => {
    expect(validateTitleUnique("Еспресо", sampleContext({ currentId: "c1" }))).toBe("");
  });

  it("відхиляє дату в майбутньому", () => {
    expect(validateNotInFuture("2026-12-28", sampleContext())).toBe(
      "Дата додавання не може бути в майбутньому",
    );
  });

  it.each([
    {
      category: "coffee" as const,
      value: "",
      expected: "Вкажіть об'єм для кави, чаю або сезонного напою",
    },
    { category: "dessert" as const, value: "120", expected: "Для десерту об'єм має бути порожнім" },
    { category: "tea" as const, value: "300", expected: "" },
  ])("перевіряє об'єм для $category", ({ category, value, expected }) => {
    expect(validateVolumeForCategory(value, sampleContext({ category }))).toBe(expected);
  });

  it("вимагає обрати оцінку", () => {
    expect(validateRatingChosen("")).toBe("Оберіть оцінку");
    expect(validateRatingChosen("5")).toBe("");
  });

  it("не вважає іншу позицію дублікатом самої себе", () => {
    const context = sampleContext({
      items: [sampleItem(), sampleItem({ id: "c2", title: "Лате" })],
    });
    expect(validateTitleUnique("Лате", context)).toBe("Позиція з такою назвою вже є в каталозі");
  });
});
