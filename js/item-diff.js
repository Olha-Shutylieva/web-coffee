export const EDITABLE_FIELDS = [
    "title",
    "sku",
    "image",
    "imageAlt",
    "category",
    "price",
    "volume",
    "addedAt",
    "description",
    "inStock",
    "sizes",
];
const editableFieldsCoverNewItem = true;
void editableFieldsCoverNewItem;
export function diffItem(original, edited) {
    const patch = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key])) {
            copyField(patch, edited, key);
        }
    }
    return patch;
}
export function isEmptyPatch(patch) {
    return Object.keys(patch).length === 0;
}
function copyField(patch, source, key) {
    patch[key] = source[key];
}
function isSameValue(left, right) {
    return JSON.stringify(left) === JSON.stringify(right);
}
//# sourceMappingURL=item-diff.js.map