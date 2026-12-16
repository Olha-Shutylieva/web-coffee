import { normalize } from "./collection.js";
import { isCategoryFilter, isSortKey } from "./guards.js";
import { DEFAULT_QUERY, } from "./types/catalog-query.js";
const QUERY_MAX = 80;
const SORT_PARAMS = {
    "title-asc": "title",
    "price-asc": "price",
    "price-desc": "-price",
    "date-desc": "-addedAt",
};
export function readCatalogQuery(params) {
    const category = params.get("category") ?? "";
    const sort = params.get("sort") ?? "";
    return {
        query: (params.get("q") ?? DEFAULT_QUERY.query).slice(0, QUERY_MAX),
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        page: parsePage(params.get("page")),
    };
}
export function writeCatalogQuery(query) {
    const params = new URLSearchParams();
    if (query.query !== DEFAULT_QUERY.query) {
        params.set("q", query.query);
    }
    if (query.category !== DEFAULT_QUERY.category) {
        params.set("category", query.category);
    }
    if (query.sort !== DEFAULT_QUERY.sort) {
        params.set("sort", query.sort);
    }
    if (query.page !== DEFAULT_QUERY.page) {
        params.set("page", String(query.page));
    }
    const text = params.toString();
    return text === "" ? "" : `?${text}`;
}
export function parsePage(value) {
    if (value === null || value.trim() === "") {
        return DEFAULT_QUERY.page;
    }
    const page = Number(value);
    if (!Number.isInteger(page) || page < 1) {
        return DEFAULT_QUERY.page;
    }
    return page;
}
export function buildWhere(query) {
    const where = {};
    if (query.category !== "all") {
        where.category = { eq: query.category };
    }
    const needle = normalize(query.query);
    if (needle !== "") {
        where.or = [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ];
    }
    return Object.keys(where).length === 0 ? null : where;
}
export function buildCatalogParams(query, perPage) {
    const params = {
        _sort: SORT_PARAMS[query.sort],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null) {
        params._where = JSON.stringify(where);
    }
    return params;
}
//# sourceMappingURL=catalog-query.js.map