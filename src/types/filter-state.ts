import { CATEGORIES } from "./item.js";

export const SORT_KEYS = ["title-asc", "price-asc", "price-desc", "date-desc"] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export const CATEGORY_FILTERS = ["all", ...CATEGORIES, "snacks"] as const;

export type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

export interface FilterState {
  query: string;
  category: CategoryFilter;
  sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
  query: "",
  category: "all",
  sort: "title-asc",
};
