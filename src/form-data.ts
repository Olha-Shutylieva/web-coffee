import { parseOptionalNumber, readText } from "./form-values.js";
import { isCategory } from "./guards.js";
import { isFormField } from "./form-fields.js";
import type { Item, NewItem, Portion } from "./types/item.js";

export interface ItemFormContext {
  id: string;
  image: string | null;
  imageAlt: string;
  sizes: readonly Portion[];
}

export interface DraftItem extends Omit<Item, "image"> {
  image: string | null;
}

export type ParseResult = { ok: true; item: DraftItem } | { ok: false; field: keyof NewItem };

const VALUE_FIELDS = [
  "title",
  "sku",
  "category",
  "price",
  "volume",
  "addedAt",
  "description",
] as const;

type ValueField = (typeof VALUE_FIELDS)[number];

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function formDataToItem(data: FormData, context: ItemFormContext): ParseResult {
  const category = readText(data, "category");
  if (!isCategory(category)) {
    return { ok: false, field: "category" };
  }
  const price = parseOptionalNumber(readText(data, "price"));
  if (price === null) {
    return { ok: false, field: "price" };
  }
  return {
    ok: true,
    item: {
      id: context.id,
      title: normalizeText(readText(data, "title")),
      sku: normalizeText(readText(data, "sku")),
      image: chosenFileName(data) ?? context.image,
      imageAlt: context.imageAlt,
      category,
      price,
      volume: parseOptionalNumber(readText(data, "volume")),
      addedAt: readText(data, "addedAt"),
      description: normalizeText(readText(data, "description")),
      inStock: data.has("inStock"),
      sizes: context.sizes,
    },
  };
}

export function toNewItem(item: DraftItem, image: string): NewItem {
  return {
    title: item.title,
    sku: item.sku,
    image: item.image ?? image,
    imageAlt: item.imageAlt,
    category: item.category,
    price: item.price,
    volume: item.volume,
    addedAt: item.addedAt,
    description: item.description,
    inStock: item.inStock,
    sizes: item.sizes,
  };
}

export function itemForCard(item: DraftItem): Item {
  return {
    ...item,
    image: item.image || "logo.svg",
  };
}

export function fillForm(form: HTMLFormElement, item: Item): void {
  for (const name of VALUE_FIELDS) {
    writeControlValue(form.elements.namedItem(name), fieldText(item, name));
  }
  const stock = form.elements.namedItem("inStock");
  if (stock instanceof HTMLInputElement) {
    stock.checked = item.inStock;
  }
  const id = form.elements.namedItem("id");
  if (id instanceof HTMLInputElement) {
    id.value = item.id;
  }
}

export function todayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${String(year)}-${month}-${day}`;
}

function chosenFileName(data: FormData): string | null {
  const file = data.get("image");
  if (typeof File === "function" && file instanceof File && file.name !== "" && file.size > 0) {
    return file.name;
  }
  return null;
}

function fieldText(item: Item, name: ValueField): string {
  const value = item[name];
  return value === null ? "" : String(value);
}

function writeControlValue(control: RadioNodeList | Element | null, value: string): void {
  if (control instanceof RadioNodeList || (control instanceof Element && isFormField(control))) {
    control.value = value;
  }
}
