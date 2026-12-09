import { CATEGORIES, type Category } from "./types/item.js";

const priceFormat = new Intl.NumberFormat("uk-UA", {
  style: "currency",
  currency: "UAH"
});

const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "long",
  timeZone: "UTC"
});

const quantityFormat = new Intl.NumberFormat("uk-UA");

const pluralRules = new Intl.PluralRules("uk-UA");

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

const itemForms: PluralForms = {
  one: "позиція",
  few: "позиції",
  many: "позицій",
  other: "позиції"
};

const foundForms: PluralForms = {
  one: "позицію",
  few: "позиції",
  many: "позицій",
  other: "позиції"
};

export function categoryLabel(category: Category): string {
  switch (category) {
    case "coffee":
      return "Кава";
    case "tea":
      return "Чай";
    case "dessert":
      return "Десерт";
    case "seasonal":
      return "Сезонне";
    default: {
      const unexpected: never = category;
      return unexpected;
    }
  }
}

function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value);
}

export function formatPrice(amount: number): string {
  return priceFormat.format(amount);
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

export function formatQuantity(value: number, unit: string): string {
  return `${quantityFormat.format(value)} ${unit}`;
}

export function formatCategory(category: string): string {
  if (isCategory(category)) {
    return categoryLabel(category);
  }
  if (category === "snacks") {
    return "Снеки";
  }
  return category;
}

export function formatAvailability(inStock: boolean): string {
  return inStock ? "є в наявності" : "немає в наявності";
}

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case "one":
    case "few":
    case "many":
      return forms[rule];
    default:
      return forms.other;
  }
}

export function formatFavoriteCount(count: number): string {
  return `У вибраному ${quantityFormat.format(count)} ${pluralize(count, itemForms)}`;
}

export function formatFoundCount(count: number): string {
  return `Знайдено ${quantityFormat.format(count)} ${pluralize(count, foundForms)}`;
}

export function formatFilterCategory(category: string): string {
  return category === "all" ? "Усі" : formatCategory(category);
}

export function volumeUnit(category: Category): string {
  return category === "dessert" ? "г" : "мл";
}

export function buildDetailsUrl(id: string, baseHref: string): string {
  const url = new URL("details.html", baseHref);
  url.searchParams.set("id", id);
  return `details.html?${url.searchParams.toString()}`;
}
