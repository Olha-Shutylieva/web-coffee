import type { Item, NewItem } from "./types/item.js";
import type { MenuItemPatch } from "./types/menu-item-patch.js";

export const EDITABLE_FIELDS = [
  "title",
  "sku",
  "image",
  "imageAlt",
  "category",
  "price",
  "volume",
  "addedAt",
  "description",
  "inStock",
  "sizes",
] as const satisfies readonly (keyof NewItem)[];

type MissingEditableField = Exclude<keyof NewItem, (typeof EDITABLE_FIELDS)[number]>;
type EditableFieldsCoverNewItem = MissingEditableField extends never ? true : never;
const editableFieldsCoverNewItem: EditableFieldsCoverNewItem = true;
void editableFieldsCoverNewItem;

export function diffItem(original: Item, edited: NewItem): MenuItemPatch {
  const patch: MenuItemPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: MenuItemPatch): boolean {
  return Object.keys(patch).length === 0;
}

function copyField<K extends keyof NewItem>(
  patch: MenuItemPatch,
  source: NewItem,
  key: K,
): void {
  patch[key] = source[key];
}

function isSameValue(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}
