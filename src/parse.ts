import { ServiceError } from "./errors.js";
import { isCategory } from "./guards.js";
import { SIZE_UNITS, type Item, type Portion, type SizeUnit } from "./types/item.js";
import type { Review } from "./types/review.js";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isSizeUnit(value: unknown): value is SizeUnit {
  return typeof value === "string" && SIZE_UNITS.some((unit) => unit === value);
}

function isPortion(value: unknown): value is Portion {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value.name === "string"
    && isFiniteNumber(value.volume)
    && isSizeUnit(value.unit)
    && isFiniteNumber(value.price)
    && isFiniteNumber(value.calories);
}

export function isItem(value: unknown): value is Item {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value.id === "string"
    && typeof value.title === "string"
    && typeof value.sku === "string"
    && typeof value.image === "string"
    && typeof value.imageAlt === "string"
    && typeof value.category === "string"
    && isCategory(value.category)
    && isFiniteNumber(value.price)
    && (value.volume === null || isFiniteNumber(value.volume))
    && typeof value.addedAt === "string"
    && typeof value.description === "string"
    && typeof value.inStock === "boolean"
    && Array.isArray(value.sizes)
    && value.sizes.every(isPortion);
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value.id === "string"
    && typeof value.itemId === "string"
    && typeof value.authorName === "string"
    && isFiniteNumber(value.rating)
    && typeof value.comment === "string"
    && typeof value.createdAt === "string";
}

export function parseList<T>(
  json: string,
  isValue: (value: unknown) => value is T,
): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isValue);
}

export function parseOne<T>(
  json: string,
  isValue: (value: unknown) => value is T,
): T {
  const data: unknown = JSON.parse(json);
  if (!isValue(data)) {
    throw new ServiceError("Відповідь сервісу має неочікувану форму");
  }
  return data;
}
