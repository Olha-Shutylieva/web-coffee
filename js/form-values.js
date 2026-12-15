export function readText(data, name) {
    const value = data.get(name);
    return typeof value === "string" ? value : "";
}
export function parseOptionalNumber(value) {
    if (value.trim() === "") {
        return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}
//# sourceMappingURL=form-values.js.map