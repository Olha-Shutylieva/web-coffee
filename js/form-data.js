import { parseOptionalNumber, readText } from "./form-values.js";
import { isCategory } from "./guards.js";
import { isFormField } from "./form-fields.js";
const VALUE_FIELDS = ["title", "sku", "category", "price", "volume", "addedAt", "description"];
export function normalizeText(value) {
    return value.trim().replace(/\s+/g, " ");
}
export function formDataToItem(data, context) {
    const category = readText(data, "category");
    if (!isCategory(category)) {
        return { ok: false, field: "category" };
    }
    const price = parseOptionalNumber(readText(data, "price"));
    if (price === null) {
        return { ok: false, field: "price" };
    }
    return {
        ok: true,
        item: {
            id: context.id,
            title: normalizeText(readText(data, "title")),
            sku: normalizeText(readText(data, "sku")),
            image: chosenFileName(data) ?? context.image,
            imageAlt: context.imageAlt,
            category,
            price,
            volume: parseOptionalNumber(readText(data, "volume")),
            addedAt: readText(data, "addedAt"),
            description: normalizeText(readText(data, "description")),
            inStock: data.has("inStock"),
            sizes: context.sizes,
        },
    };
}
export function toNewItem(item, image) {
    return {
        title: item.title,
        sku: item.sku,
        image: item.image ?? image,
        imageAlt: item.imageAlt,
        category: item.category,
        price: item.price,
        volume: item.volume,
        addedAt: item.addedAt,
        description: item.description,
        inStock: item.inStock,
        sizes: item.sizes,
    };
}
export function itemForCard(item) {
    return {
        ...item,
        image: item.image || "logo.svg",
    };
}
export function fillForm(form, item) {
    for (const name of VALUE_FIELDS) {
        writeControlValue(form.elements.namedItem(name), fieldText(item, name));
    }
    const stock = form.elements.namedItem("inStock");
    if (stock instanceof HTMLInputElement) {
        stock.checked = item.inStock;
    }
    const id = form.elements.namedItem("id");
    if (id instanceof HTMLInputElement) {
        id.value = item.id;
    }
}
export function todayIso(now = new Date()) {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
function chosenFileName(data) {
    const file = data.get("image");
    if (typeof File === "function" && file instanceof File && file.name !== "" && file.size > 0) {
        return file.name;
    }
    return null;
}
function fieldText(item, name) {
    const value = item[name];
    return value === null ? "" : String(value);
}
function writeControlValue(control, value) {
    if (control instanceof RadioNodeList || (control instanceof Element && isFormField(control))) {
        control.value = value;
    }
}
//# sourceMappingURL=form-data.js.map