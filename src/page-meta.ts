import type { Item } from "./types/item.js";

export const SITE_ORIGIN = "https://olha-shutylieva.github.io/web-coffee";

export function updateDetailsMetadata(
  title: string,
  description: string,
  pagePath: string,
): void {
  document.title = title;
  setNamedMeta("description", description);
  setPropertyMeta("og:title", title);
  setPropertyMeta("og:description", description);

  const absoluteUrl = `${SITE_ORIGIN}/${pagePath}`;
  setPropertyMeta("og:url", absoluteUrl);

  const canonical = document.querySelector("link[rel='canonical']");
  if (canonical instanceof HTMLLinkElement) {
    canonical.href = absoluteUrl;
  }
}

export function detailsItemDescription(item: Item): string {
  const text = item.description.trim();
  if (text === "") {
    return `${item.title} у меню кав'ярні: фото, характеристики та порції з цінами.`;
  }
  return `${item.title}. ${text}`;
}

function setNamedMeta(name: string, content: string): void {
  const meta = document.querySelector(`meta[name='${name}']`);
  if (meta instanceof HTMLMetaElement) {
    meta.content = content;
  }
}

function setPropertyMeta(property: string, content: string): void {
  const meta = document.querySelector(`meta[property='${property}']`);
  if (meta instanceof HTMLMetaElement) {
    meta.content = content;
  }
}
