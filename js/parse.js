import { ServiceError } from "./errors.js";
import { isCategory } from "./guards.js";
import { SIZE_UNITS } from "./types/item.js";
export function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}
function isSizeUnit(value) {
    return typeof value === "string" && SIZE_UNITS.some((unit) => unit === value);
}
function isPortion(value) {
    if (!isRecord(value)) {
        return false;
    }
    return typeof value.name === "string"
        && isFiniteNumber(value.volume)
        && isSizeUnit(value.unit)
        && isFiniteNumber(value.price)
        && isFiniteNumber(value.calories);
}
export function isItem(value) {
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
export function isReview(value) {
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
export function parseList(json, isValue) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isValue);
}
export function parseOne(json, isValue) {
    const data = JSON.parse(json);
    if (!isValue(data)) {
        throw new ServiceError("Відповідь сервісу має неочікувану форму");
    }
    return data;
}
function isPageLink(value) {
    return value === null || (typeof value === "number" && Number.isInteger(value) && value >= 1);
}
export function isPageResponse(value) {
    if (!isRecord(value) || !Array.isArray(value.data)) {
        return false;
    }
    return isFiniteNumber(value.pages)
        && isFiniteNumber(value.items)
        && isPageLink(value.first)
        && isPageLink(value.prev);
}
export function parsePageResponse(json) {
    let data;
    try {
        data = JSON.parse(json);
    }
    catch {
        return null;
    }
    if (!isPageResponse(data)) {
        return null;
    }
    const page = data.prev === null ? (data.first ?? 1) : data.prev + 1;
    const rows = data.data;
    return {
        data: rows.filter(isItem),
        page,
        pages: data.pages,
        total: data.items,
    };
}
//# sourceMappingURL=parse.js.map