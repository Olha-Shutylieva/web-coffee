import { describe, expect, it } from "vitest";
import { isItem, isReview, parseList, parseOne, parsePageResponse } from "../src/parse.js";
import { sampleItem } from "./helpers.js";

describe("розбір даних ззовні", () => {
  it("приймає коректну позицію меню", () => {
    expect(isItem(sampleItem())).toBe(true);
  });

  it.each([
    { value: null },
    { value: [] },
    { value: { id: "c1" } },
    { value: { ...sampleItem(), price: "45" } },
    { value: { ...sampleItem(), category: "snacks" } },
  ])("відхиляє непридатну позицію", ({ value }) => {
    expect(isItem(value)).toBe(false);
  });

  it("відхиляє позицію з непридатною порцією", () => {
    expect(isItem({ ...sampleItem(), sizes: [{ name: "Мала" }] })).toBe(false);
  });

  it("приймає коректний відгук", () => {
    expect(
      isReview({
        id: "r1",
        itemId: "c1",
        authorName: "Оля",
        rating: 5,
        comment: "Смачно",
        createdAt: "2026-03-01",
      }),
    ).toBe(true);
  });

  it("відкидає елементи списку, що не пройшли перевірку", () => {
    const json = JSON.stringify([sampleItem(), { id: 1 }]);
    expect(parseList(json, isItem)).toEqual([sampleItem()]);
  });

  it("кидає помилку, якщо один об'єкт має неочікувану форму", () => {
    expect(() => parseOne("{}", isItem)).toThrow("Відповідь сервісу має неочікувану форму");
  });

  it("розбирає сторінку json-server", () => {
    const json = JSON.stringify({
      first: 1,
      prev: null,
      next: 2,
      last: 2,
      pages: 2,
      items: 3,
      data: [sampleItem()],
    });
    expect(parsePageResponse(json)).toEqual({
      data: [sampleItem()],
      page: 1,
      pages: 2,
      total: 3,
    });
  });

  it("повертає null для пошкодженого тіла сторінки", () => {
    expect(parsePageResponse("{broken")).toBeNull();
    expect(parsePageResponse(JSON.stringify({ data: [] }))).toBeNull();
  });
});
