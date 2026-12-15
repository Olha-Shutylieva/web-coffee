import { CATEGORIES } from "./item.js";
export const SORT_KEYS = ["title-asc", "price-asc", "price-desc", "date-desc"];
export const CATEGORY_FILTERS = ["all", ...CATEGORIES, "snacks"];
export const DEFAULT_STATE = {
    query: "",
    category: "all",
    sort: "title-asc"
};
//# sourceMappingURL=filter-state.js.map