import type { Page } from "./types/catalog-query.js";

export function paginate<T>(items: readonly T[], page: number, perPage: number): Page<T> {
  const total = items.length;
  const size = Number.isInteger(perPage) && perPage > 0 ? perPage : 1;
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Number.isInteger(page) ? Math.min(Math.max(page, 1), pages) : 1;
  const start = (current - 1) * size;
  return {
    data: items.slice(start, start + size),
    page: current,
    pages,
    total,
  };
}
