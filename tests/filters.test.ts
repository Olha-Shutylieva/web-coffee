import { describe, expect, it } from "vitest";
import { readFilterState, readFilterStateFromSearch, writeFilterState } from "../src/filters.js";

describe("читання фільтрів з адреси", () => {
  it("підставляє значення за замовчуванням", () => {
    expect(readFilterStateFromSearch("")).toEqual({
      query: "",
      category: "all",
      sort: "title-asc",
    });
  });

  it("відкидає невідомі категорію і сортування", () => {
    expect(readFilterStateFromSearch("?query=лате&category=juice&sort=rating")).toEqual({
      query: "лате",
      category: "all",
      sort: "title-asc",
    });
  });

  it("читає стан фільтрів із форми", () => {
    const data = new FormData();
    data.set("query", "лате");
    data.set("category", "coffee");
    data.set("sort", "price-asc");
    expect(readFilterState(data)).toEqual({
      query: "лате",
      category: "coffee",
      sort: "price-asc",
    });
  });

  it("записує стан фільтрів у форму", () => {
    document.body.innerHTML = `
      <form>
        <input name="query">
        <input type="radio" name="category" value="all">
        <input type="radio" name="category" value="tea">
        <select name="sort">
          <option value="title-asc">назва</option>
          <option value="price-desc">ціна</option>
        </select>
      </form>
    `;
    const form = document.querySelector("form");
    if (!(form instanceof HTMLFormElement)) {
      throw new Error("форма не створена");
    }
    writeFilterState(form, { query: "матча", category: "tea", sort: "price-desc" });
    const query = form.elements.namedItem("query");
    const tea = form.querySelector("input[value='tea']");
    const sort = form.elements.namedItem("sort");
    expect(query instanceof HTMLInputElement && query.value).toBe("матча");
    expect(tea instanceof HTMLInputElement && tea.checked).toBe(true);
    expect(sort instanceof HTMLSelectElement && sort.value).toBe("price-desc");
  });
});
