export const IMAGE_WIDTHS = [320, 480, 640, 960] as const;

export const CARD_SIZES = "(width >= 64rem) 24rem, (width >= 40rem) 45vw, calc(100vw - 3rem)";

export const WIDE_WIDTHS = [960, 1440] as const;
export const SQUARE_WIDTHS = [480, 720] as const;

export const WIDE_SIZES = "(width >= 64rem) 40rem, 100vw";
export const SQUARE_SIZES = "100vw";

export function publicAsset(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function buildImagePath(id: string, width: number): string {
  return publicAsset(`images/${encodeURIComponent(id)}-${String(width)}.webp`);
}

export function buildCropPath(id: string, crop: "wide" | "square", width: number): string {
  return publicAsset(`images/${encodeURIComponent(id)}-${crop}-${String(width)}.webp`);
}

export function buildSrcset(id: string, widths: readonly number[]): string {
  return widths.map((width) => `${buildImagePath(id, width)} ${String(width)}w`).join(", ");
}

export function buildCropSrcset(
  id: string,
  crop: "wide" | "square",
  widths: readonly number[],
): string {
  return widths.map((width) => `${buildCropPath(id, crop, width)} ${String(width)}w`).join(", ");
}
