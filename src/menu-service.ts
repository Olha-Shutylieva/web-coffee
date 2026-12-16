import type { Category, Item } from "./types/item.js";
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
  getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
