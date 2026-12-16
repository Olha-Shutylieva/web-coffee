export function paginate(items, page, perPage) {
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
//# sourceMappingURL=paginate.js.map