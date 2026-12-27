import { describe, expect, it } from "vitest";
import {
  applyFilters,
  calculateStats,
  countByCategory,
  filterByCategory,
  filterByQuery,
  lookupItem,
} from "../src/collection.js";
import { sampleItem } from "./helpers.js";

const espresso = sampleItem();
const latte = sampleItem({
  id: "c2",
  title: "Лате",
  price: 80,
  addedAt: "2026-01-20",
  description: "Молочна кава.",
});
const tea = sampleItem({
  id: "c4",
  title: "Матча",
  category: "tea",
  price: 90,
  addedAt: "2026-03-01",
  description: "Зелений чай.",
  inStock: false,
});

describe("фільтрація каталогу", () => {
  it.each([
    { query: "", expected: 3 },
    { query: "лате", expected: 1 },
    { query: "чай", expected: 1 },
    { query: "какао", expected: 0 },
  ])("шукає за запитом «$query»", ({ query, expected }) => {
    expect(filterByQuery([espresso, latte, tea], query)).toHaveLength(expected);
  });

  it.each([
    { category: "all" as const, expected: 3 },
    { category: "coffee" as const, expected: 2 },
    { category: "tea" as const, expected: 1 },
    { category: "snacks" as const, expected: 0 },
  ])("фільтрує категорію $category", ({ category, expected }) => {
    expect(filterByCategory([espresso, latte, tea], category)).toHaveLength(expected);
  });

  it("застосовує пошук, категорію і сортування разом", () => {
    const result = applyFilters([latte, espresso, tea], {
      query: "",
      category: "coffee",
      sort: "price-asc",
    });
    expect(result.map((item) => item.id)).toEqual(["c1", "c2"]);
  });
});

describe("сортування каталогу", () => {
  it.each([
    { sort: "title-asc" as const, expected: ["c1", "c2", "c4"] },
    { sort: "price-asc" as const, expected: ["c1", "c2", "c4"] },
    { sort: "price-desc" as const, expected: ["c4", "c2", "c1"] },
    { sort: "date-desc" as const, expected: ["c4", "c1", "c2"] },
  ])("сортує ключем $sort", ({ sort, expected }) => {
    const result = applyFilters([latte, tea, espresso], {
      query: "",
      category: "all",
      sort,
    });
    expect(result.map((item) => item.id)).toEqual(expected);
  });
});

describe("статистика каталогу", () => {
  it("рахує кількість, середню, мінімум, максимум і наявність", () => {
    expect(calculateStats([espresso, latte, tea])).toEqual({
      count: 3,
      average: (45 + 80 + 90) / 3,
      min: 45,
      max: 90,
      inStock: 2,
    });
  });

  it("повертає порожню статистику для порожнього списку", () => {
    expect(calculateStats([])).toEqual({
      count: 0,
      average: null,
      min: null,
      max: null,
      inStock: 0,
    });
  });

  it("рахує позиції за категоріями", () => {
    expect(countByCategory([espresso, latte, tea])).toEqual({
      coffee: 2,
      tea: 1,
      dessert: 0,
      seasonal: 0,
    });
  });
});

describe("пошук позиції за ідентифікатором", () => {
  it("знаходить наявну позицію і повідомляє про відсутню", () => {
    expect(lookupItem([espresso, latte], "c2")).toEqual({ status: "found", item: latte });
    expect(lookupItem([espresso], "missing")).toEqual({ status: "not-found", id: "missing" });
    expect(lookupItem([espresso], null)).toEqual({ status: "not-found", id: null });
  });
});
