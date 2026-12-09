import type { Category, Item } from "./item.js";

export interface ValidationContext {
  items: readonly Item[];
  currentId: string | null;
  today: string;
  category: Category | "";
}

export type Validator = (value: string, context: ValidationContext) => string;
