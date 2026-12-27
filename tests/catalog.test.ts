import { describe, expect, it } from "vitest";
import { renderCatalog } from "../src/catalog.js";
import { CARD_TEMPLATE_HTML, createTemplate, sampleItem } from "./helpers.js";

describe("рендер каталогу", () => {
  it("малює картки позицій у списку", () => {
    const list = document.createElement("ul");
    const count = renderCatalog(
      list,
      [sampleItem(), sampleItem({ id: "c2", title: "Лате" })],
      createTemplate(CARD_TEMPLATE_HTML),
      "http://localhost/",
    );
    expect(count).toBe(2);
    expect(list.querySelectorAll(".card")).toHaveLength(2);
  });

  it("показує порожній стан, якщо позицій немає", () => {
    const list = document.createElement("ul");
    const count = renderCatalog(list, [], createTemplate(CARD_TEMPLATE_HTML), "http://localhost/");
    expect(count).toBe(0);
    expect(list.textContent).toContain("У меню ще немає позицій.");
  });

  it("кидає помилку, якщо шаблон картки неповний", () => {
    const list = document.createElement("ul");
    expect(() =>
      renderCatalog(list, [sampleItem()], createTemplate("<div></div>"), "http://localhost/"),
    ).toThrow("Не знайдено елемент .card потрібного типу");
  });
});
