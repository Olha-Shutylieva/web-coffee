export async function loadDetails(service, id, signal) {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getItem(id, signal),
        service.getReviews(id, signal),
    ]);
    if (itemResult.status === "rejected") {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const sameCategory = await service.getItemsByCategory(item.category, signal);
    return {
        item,
        reviews: reviewsResult.status === "fulfilled" ? reviewsResult.value : null,
        related: sameCategory.filter((other) => other.id !== item.id),
    };
}
//# sourceMappingURL=details-loader.js.map