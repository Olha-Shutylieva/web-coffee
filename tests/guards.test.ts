import { describe, expect, it } from "vitest";
import { isCategory, isCategoryFilter, isSortKey } from "../src/guards.js";

describe("функції-перевірки", () => {
  it.each([
    { value: "coffee", expected: true },
    { value: "tea", expected: true },
    { value: "snacks", expected: false },
  ])("перевіряє категорію $value", ({ value, expected }) => {
    expect(isCategory(value)).toBe(expected);
  });

  it("приймає фільтр «усі» і снеки", () => {
    expect(isCategoryFilter("all")).toBe(true);
    expect(isCategoryFilter("snacks")).toBe(true);
    expect(isCategoryFilter("juice")).toBe(false);
  });

  it("приймає лише відомі ключі сортування", () => {
    expect(isSortKey("price-asc")).toBe(true);
    expect(isSortKey("rating")).toBe(false);
  });
});
