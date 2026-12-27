import type { Category, Item } from "./types/item.js";
import type { CategoryFilter, FilterState, SortKey } from "./types/filter-state.js";

const titleCollator = new Intl.Collator("uk-UA");

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase("uk-UA");
}

export function matchesQuery(item: Item, query: string): boolean {
  const needle = normalize(query);
  if (needle === "") {
    return true;
  }
  return normalize(item.title).includes(needle) || normalize(item.description).includes(needle);
}

export function filterByQuery(items: readonly Item[], query: string): Item[] {
  return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(items: readonly Item[], category: CategoryFilter): Item[] {
  if (category === "all") {
    return [...items];
  }
  if (category === "snacks") {
    return [];
  }
  return items.filter((item) => item.category === category);
}

export function compareByTitle(a: Item, b: Item): number {
  return titleCollator.compare(a.title, b.title);
}

export function compareByPriceAsc(a: Item, b: Item): number {
  return a.price - b.price;
}

export function compareByDateDesc(a: Item, b: Item): number {
  return b.addedAt.localeCompare(a.addedAt);
}

type Comparator<T> = (a: T, b: T) => number;

const COMPARATORS = {
  "title-asc": compareByTitle,
  "price-asc": compareByPriceAsc,
  "price-desc": (a: Item, b: Item): number => compareByPriceAsc(b, a),
  "date-desc": compareByDateDesc,
} satisfies Record<SortKey, Comparator<Item>>;

export function getComparator(sortKey: SortKey): Comparator<Item> {
  return COMPARATORS[sortKey];
}

export function applyFilters(items: readonly Item[], state: FilterState): Item[] {
  return filterByCategory(filterByQuery(items, state.query), state.category).toSorted(
    getComparator(state.sort),
  );
}

export interface CatalogStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  inStock: number;
}

interface StatsAccumulator {
  count: number;
  total: number;
  min: number;
  max: number;
  inStock: number;
}

export function calculateStats(items: readonly Item[]): CatalogStats {
  const initial: StatsAccumulator = {
    count: 0,
    total: 0,
    min: Infinity,
    max: -Infinity,
    inStock: 0,
  };
  const acc = items.reduce(
    (result, item) => ({
      count: result.count + 1,
      total: result.total + item.price,
      min: Math.min(result.min, item.price),
      max: Math.max(result.max, item.price),
      inStock: result.inStock + (item.inStock ? 1 : 0),
    }),
    initial,
  );

  return {
    count: acc.count,
    average: acc.count === 0 ? null : acc.total / acc.count,
    min: acc.count === 0 ? null : acc.min,
    max: acc.count === 0 ? null : acc.max,
    inStock: acc.inStock,
  };
}

function createEmptyCounts(): Record<Category, number> {
  return { coffee: 0, tea: 0, dessert: 0, seasonal: 0 };
}

export function countByCategory(items: readonly Item[]): Record<Category, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}

export type LookupResult =
  { status: "found"; item: Item } | { status: "not-found"; id: string | null };

export function lookupItem(items: readonly Item[], id: string | null): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined ? { status: "not-found", id } : { status: "found", item };
}
