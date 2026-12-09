export const CATEGORIES = ["coffee", "tea", "dessert", "seasonal"] as const;

export type Category = (typeof CATEGORIES)[number];

export const SIZE_UNITS = ["мл", "г"] as const;

export type SizeUnit = (typeof SIZE_UNITS)[number];

export interface Portion {
  name: string;
  volume: number;
  unit: SizeUnit;
  price: number;
  calories: number;
}

export interface Item {
  readonly id: string;
  title: string;
  sku: string;
  image: string;
  imageAlt: string;
  category: Category;
  price: number;
  volume: number | null;
  addedAt: string;
  description: string;
  inStock: boolean;
  sizes: readonly Portion[];
}

export type NewItem = Omit<Item, "id">;
