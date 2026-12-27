import type { Item } from "../src/types/item.js";
import type { ValidationContext } from "../src/types/validation.js";

export function sampleItem(overrides: Partial<Item> = {}): Item {
  return {
    id: "c1",
    title: "Еспресо",
    sku: "ES-001",
    image: "espresso.png",
    imageAlt: "Чашка еспресо",
    category: "coffee",
    price: 45,
    volume: 40,
    addedAt: "2026-02-14",
    description: "Щільна крема.",
    inStock: true,
    sizes: [{ name: "Одинарний", volume: 30, unit: "мл", price: 40, calories: 5 }],
    ...overrides,
  };
}

export function sampleContext(overrides: Partial<ValidationContext> = {}): ValidationContext {
  return {
    items: [sampleItem()],
    currentId: null,
    today: "2026-12-27",
    category: "coffee",
    ...overrides,
  };
}

export const CARD_TEMPLATE_HTML = `
  <article class="card">
    <h2 class="card__title">
      <a class="card__title-link" href="details.html"></a>
    </h2>
    <p class="card__media">
      <img width="320" height="210" loading="lazy" alt="">
    </p>
    <p class="card__description">
      <span class="card__description-text" hidden></span>
    </p>
    <div class="card__footer">
      <div class="card__tags">
        <p class="card__badge"></p>
        <p class="status"></p>
      </div>
      <p class="card__meta">
        <data class="card__price" value=""></data>
        <data class="card__volume" value=""></data>
        <span class="card__actions">
          <button class="card__icon" type="button" data-action="favorite" aria-pressed="false" aria-label="У вибране"></button>
          <button class="card__icon" type="button" data-action="toggle-description" aria-expanded="false" aria-controls="description" aria-label="Показати опис"></button>
        </span>
      </p>
      <p class="card__added"><time datetime=""></time></p>
    </div>
  </article>
`;

export function createTemplate(html: string): HTMLTemplateElement {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template;
}
