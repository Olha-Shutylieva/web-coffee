import { describe, expect, it } from "vitest";
import { paginate } from "../src/paginate.js";

describe("пагінація", () => {
  it.each([
    { page: 1, perPage: 2, expected: ["a", "b"], current: 1, pages: 3 },
    { page: 2, perPage: 2, expected: ["c", "d"], current: 2, pages: 3 },
    { page: 9, perPage: 2, expected: ["e"], current: 3, pages: 3 },
    { page: 0, perPage: 2, expected: ["a", "b"], current: 1, pages: 3 },
  ])("повертає сторінку $page", ({ page, perPage, expected, current, pages }) => {
    const result = paginate(["a", "b", "c", "d", "e"], page, perPage);
    expect(result.data).toEqual(expected);
    expect(result.page).toBe(current);
    expect(result.pages).toBe(pages);
    expect(result.total).toBe(5);
  });

  it("для порожнього списку лишає одну сторінку", () => {
    expect(paginate([], 1, 6)).toEqual({
      data: [],
      page: 1,
      pages: 1,
      total: 0,
    });
  });
});
