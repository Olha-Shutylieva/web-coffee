import { CATEGORIES } from "./types/item.js";
const priceFormat = new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH"
});
const dateFormat = new Intl.DateTimeFormat("uk-UA", {
    dateStyle: "long",
    timeZone: "UTC"
});
const quantityFormat = new Intl.NumberFormat("uk-UA");
const pluralRules = new Intl.PluralRules("uk-UA");
const itemForms = {
    one: "позиція",
    few: "позиції",
    many: "позицій",
    other: "позиції"
};
const foundForms = {
    one: "позицію",
    few: "позиції",
    many: "позицій",
    other: "позиції"
};
export function categoryLabel(category) {
    switch (category) {
        case "coffee":
            return "Кава";
        case "tea":
            return "Чай";
        case "dessert":
            return "Десерт";
        case "seasonal":
            return "Сезонне";
        default: {
            const unexpected = category;
            return unexpected;
        }
    }
}
function isCategory(value) {
    return CATEGORIES.some((category) => category === value);
}
export function formatPrice(amount) {
    return priceFormat.format(amount);
}
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
export function formatQuantity(value, unit) {
    return `${quantityFormat.format(value)} ${unit}`;
}
export function formatCategory(category) {
    if (isCategory(category)) {
        return categoryLabel(category);
    }
    if (category === "snacks") {
        return "Снеки";
    }
    return category;
}
export function formatAvailability(inStock) {
    return inStock ? "є в наявності" : "немає в наявності";
}
export function pluralize(count, forms) {
    const rule = pluralRules.select(count);
    switch (rule) {
        case "one":
        case "few":
        case "many":
            return forms[rule];
        default:
            return forms.other;
    }
}
export function formatFavoriteCount(count) {
    return `У вибраному ${quantityFormat.format(count)} ${pluralize(count, itemForms)}`;
}
export function formatFoundCount(count) {
    return `Знайдено ${quantityFormat.format(count)} ${pluralize(count, foundForms)}`;
}
export function formatFilterCategory(category) {
    return category === "all" ? "Усі" : formatCategory(category);
}
export function volumeUnit(category) {
    return category === "dessert" ? "г" : "мл";
}
export function buildDetailsUrl(id, baseHref) {
    const url = new URL("details.html", baseHref);
    url.searchParams.set("id", id);
    return `details.html?${url.searchParams.toString()}`;
}
//# sourceMappingURL=format.js.map