import { describe, expect, it } from "vitest";
import { createCard } from "../src/card.js";
import { CARD_TEMPLATE_HTML, createTemplate, sampleItem } from "./helpers.js";

describe("створення картки", () => {
  it("заповнює шаблон даними позиції", () => {
    const card = createCard(sampleItem(), createTemplate(CARD_TEMPLATE_HTML), "http://localhost/");
    expect(card.dataset.id).toBe("c1");
    const title = card.querySelector(".card__title-link");
    expect(title?.textContent).toBe("Еспресо");
    const image = card.querySelector("img");
    expect(image?.getAttribute("alt")).toBe("Чашка еспресо");
  });

  it("кидає помилку для неповного шаблону", () => {
    const template = createTemplate("<article class='card'></article>");
    expect(() => createCard(sampleItem(), template, "http://localhost/")).toThrow(
      "Не знайдено елемент .card__title-link потрібного типу",
    );
  });
});
