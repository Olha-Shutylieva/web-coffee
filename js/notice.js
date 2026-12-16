export const NOTICES = {
    created: "Позицію додано",
    deleted: "Позицію видалено",
};
export function readNotice(value) {
    if (value === "created" || value === "deleted") {
        return value;
    }
    return null;
}
export function showPageNotice(status) {
    const url = new URL(window.location.href);
    const notice = readNotice(url.searchParams.get("notice"));
    if (notice === null) {
        return;
    }
    status.textContent = NOTICES[notice];
    url.searchParams.delete("notice");
    const search = url.searchParams.toString();
    history.replaceState(null, "", `${url.pathname}${search === "" ? "" : `?${search}`}${url.hash}`);
}
//# sourceMappingURL=notice.js.map