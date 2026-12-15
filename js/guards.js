import { CATEGORIES } from "./types/item.js";
import { CATEGORY_FILTERS, SORT_KEYS } from "./types/filter-state.js";
export function isCategory(value) {
    return CATEGORIES.some((category) => category === value);
}
export function isCategoryFilter(value) {
    return CATEGORY_FILTERS.some((category) => category === value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
//# sourceMappingURL=guards.js.map