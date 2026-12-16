const KEPT_PARAMS = ["source", "delay", "failureRate"];
export function assignPage(path, params) {
    const current = new URLSearchParams(window.location.search);
    for (const key of KEPT_PARAMS) {
        const value = current.get(key);
        if (value !== null && !params.has(key)) {
            params.set(key, value);
        }
    }
    const search = params.toString();
    window.location.assign(search === "" ? path : `${path}?${search}`);
}
//# sourceMappingURL=page-url.js.map