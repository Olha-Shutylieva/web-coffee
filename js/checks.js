import { isCardAction } from "./actions.js";
import { formDataToItem } from "./form-data.js";
import { readFilterState } from "./filters.js";
import { parseOptionalNumber } from "./form-values.js";
import { isCategory, isCategoryFilter, isSortKey } from "./guards.js";
import { DEFAULT_STATE } from "./types/filter-state.js";
function formDataFrom(values) {
    const data = new FormData();
    for (const [name, value] of Object.entries(values)) {
        data.append(name, value);
    }
    return data;
}
function checkGuards() {
    console.assert(isCategory("coffee"), "coffee is a category");
    console.assert(!isCategory("Coffee"), "category check is case-sensitive");
    console.assert(!isCategory(""), "empty string is not a category");
    console.assert(isCategoryFilter("snacks"), "snacks is a catalog filter");
    console.assert(!isCategoryFilter("juice"), "forged filter is rejected");
    console.assert(!isCategoryFilter(""), "empty string is not a filter");
    console.assert(isSortKey("price-asc"), "price-asc is a sort key");
    console.assert(!isSortKey("Price-asc"), "sort check is case-sensitive");
    console.assert(!isSortKey(""), "empty string is not a sort key");
    console.assert(isCardAction("favorite"), "favorite is a card action");
    console.assert(!isCardAction("Favorite"), "action check is case-sensitive");
    console.assert(!isCardAction(""), "empty string is not an action");
    console.assert(!isCardAction(undefined), "undefined is not an action");
}
function checkFilters() {
    const forged = readFilterState(formDataFrom({
        query: "лате",
        category: "juice",
        sort: "price",
    }));
    console.assert(forged.query === "лате", "query is kept");
    console.assert(forged.category === DEFAULT_STATE.category, "forged category falls back to all");
    console.assert(forged.sort === DEFAULT_STATE.sort, "forged sort falls back to the default");
    const snacks = readFilterState(formDataFrom({ category: "snacks", sort: "date-desc" }));
    console.assert(snacks.category === "snacks", "snacks stays a filter");
    console.assert(snacks.sort === "date-desc", "known sort is kept");
    const empty = readFilterState(new FormData());
    console.assert(empty.query === "", "empty form has an empty query");
    console.assert(empty.category === DEFAULT_STATE.category, "empty form uses the default category");
    console.assert(empty.sort === DEFAULT_STATE.sort, "empty form uses the default sort");
}
function checkNumbers() {
    console.assert(parseOptionalNumber("") === null, "empty number is null");
    console.assert(parseOptionalNumber("   ") === null, "blank number is null");
    console.assert(parseOptionalNumber("ні") === null, "non-numeric text is null");
    console.assert(parseOptionalNumber("80") === 80, "numeric text parses");
}
function checkFormItem() {
    const context = {
        id: "new",
        image: null,
        imageAlt: "Фото позиції меню",
        sizes: [],
    };
    const ok = formDataToItem(formDataFrom({
        title: "  Капучино   великий  ",
        sku: " CF-014 ",
        category: "dessert",
        price: "80",
        volume: "",
        addedAt: "2026-03-01",
        description: "  м'яка   кава ",
    }), context);
    console.assert(ok.ok === true && ok.item.title === "Капучино великий", "title spaces collapse");
    console.assert(ok.ok === true && ok.item.volume === null, "empty optional number is null");
    console.assert(ok.ok === true && ok.item.inStock === false, "missing checkbox is false");
    console.assert(ok.ok === true && ok.item.price === 80, "price is a number");
    const bad = formDataToItem(formDataFrom({
        title: "Сік",
        sku: "JX-001",
        category: "juice",
        price: "40",
        volume: "200",
        addedAt: "2026-03-01",
        description: "Сік",
    }), { ...context, id: "bad" });
    console.assert(bad.ok === false && bad.field === "category", "forged category is rejected");
}
checkGuards();
checkFilters();
checkNumbers();
checkFormItem();
console.log("checks: ok");
//# sourceMappingURL=checks.js.map