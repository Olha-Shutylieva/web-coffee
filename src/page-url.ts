const KEPT_PARAMS = ["source", "delay", "failureRate"] as const;

export function assignPage(path: string, params: URLSearchParams): void {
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
