import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { Category, Item, NewItem } from "./types/item.js";
import type { MenuItemPatch } from "./types/menu-item-patch.js";
import type { Review } from "./types/review.js";

export interface MenuService {
  getItems(signal?: AbortSignal): Promise<readonly Item[]>;
  getItem(id: string, signal?: AbortSignal): Promise<Item>;
  getItemsByCategory(
    category: Category,
    signal?: AbortSignal,
  ): Promise<readonly Item[]>;
  searchItems(
    query: string,
    signal?: AbortSignal,
  ): Promise<readonly Item[]>;
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Item>>;
  createItem(item: NewItem, signal?: AbortSignal): Promise<Item>;
  updateItem(id: string, patch: MenuItemPatch, signal?: AbortSignal): Promise<Item>;
  deleteItem(id: string, signal?: AbortSignal): Promise<Item>;
  getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
