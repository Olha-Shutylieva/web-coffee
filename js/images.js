export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const CARD_SIZES = "(width >= 64rem) 24rem, (width >= 40rem) 45vw, calc(100vw - 3rem)";
export const WIDE_WIDTHS = [960, 1440];
export const SQUARE_WIDTHS = [480, 720];
export const WIDE_SIZES = "(width >= 64rem) 40rem, 100vw";
export const SQUARE_SIZES = "100vw";
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildCropPath(id, crop, width) {
    return `images/${encodeURIComponent(id)}-${crop}-${width}.webp`;
}
export function buildSrcset(id, widths) {
    return widths
        .map((width) => `${buildImagePath(id, width)} ${width}w`)
        .join(", ");
}
export function buildCropSrcset(id, crop, widths) {
    return widths
        .map((width) => `${buildCropPath(id, crop, width)} ${width}w`)
        .join(", ");
}
//# sourceMappingURL=images.js.map