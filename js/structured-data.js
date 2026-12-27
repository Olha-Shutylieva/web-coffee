import { SITE_ORIGIN } from "./page-meta.js";
export function createItemJsonLd(item) {
    return {
        "@context": "https://schema.org",
        "@type": "MenuItem",
        name: item.title,
        description: item.description,
        image: `${SITE_ORIGIN}/images/${encodeURIComponent(item.id)}-640.webp`,
        url: `${SITE_ORIGIN}/details.html?id=${encodeURIComponent(item.id)}`,
        offers: {
            "@type": "Offer",
            price: item.price,
            priceCurrency: "UAH",
            availability: item.inStock
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
        },
    };
}
export function applyItemJsonLd(item) {
    const existing = document.getElementById("item-jsonld");
    if (item === null) {
        existing?.remove();
        return;
    }
    const script = existing instanceof HTMLScriptElement
        ? existing
        : document.createElement("script");
    script.id = "item-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(createItemJsonLd(item));
    if (existing === null) {
        document.head.append(script);
    }
}
//# sourceMappingURL=structured-data.js.map