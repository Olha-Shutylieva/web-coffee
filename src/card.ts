import { requireElement } from "./dom.js";
import {
  buildDetailsUrl,
  formatAvailability,
  formatCategory,
  formatDate,
  formatPrice,
  formatQuantity,
  volumeUnit,
} from "./format.js";
import { CARD_SIZES, IMAGE_WIDTHS, buildImagePath, buildSrcset } from "./images.js";
import { setTransitionName } from "./motion.js";
import { assignSafeHref, assignSafeSrc, toSafeSrcset } from "./safe-url.js";
import type { Item } from "./types/item.js";

const STAGGER_LIMIT = 8;

export function createCard(
  item: Item,
  template: HTMLTemplateElement,
  pageHref: string,
  index = 99,
  priority = index < 2,
): HTMLElement {
  const fragment = document.importNode(template.content, true);
  const card = requireElement(".card", HTMLElement, fragment);
  card.dataset.id = item.id;
  card.dataset.inStock = String(item.inStock);
  card.style.setProperty("--stagger-index", String(Math.min(Math.max(index, 0), STAGGER_LIMIT)));

  const link = requireElement(".card__title-link", HTMLAnchorElement, card);
  assignSafeHref(link, buildDetailsUrl(item.id, pageHref));
  link.textContent = item.title;

  const image = requireElement("img", HTMLImageElement, card);
  image.srcset = toSafeSrcset(buildSrcset(item.id, IMAGE_WIDTHS));
  image.sizes = CARD_SIZES;
  image.width = 640;
  image.height = 420;
  if (priority) {
    image.loading = "eager";
    image.fetchPriority = "high";
  } else {
    image.loading = "lazy";
    image.removeAttribute("fetchpriority");
  }
  assignSafeSrc(image, buildImagePath(item.id, 640));
  image.alt = item.imageAlt;
  setTransitionName(image, item.id);

  const description = requireElement(".card__description-text", HTMLSpanElement, card);
  description.id = `description-${item.id}`;
  description.textContent = item.description;

  const toggle = requireElement("[data-action='toggle-description']", HTMLButtonElement, card);
  toggle.setAttribute("aria-controls", description.id);

  requireElement(".card__badge", HTMLParagraphElement, card).textContent = formatCategory(
    item.category,
  );

  const status = requireElement(".status", HTMLParagraphElement, card);
  status.classList.add(item.inStock ? "status--available" : "status--unavailable");
  status.textContent = formatAvailability(item.inStock);

  const price = requireElement(".card__price", HTMLDataElement, card);
  price.value = String(item.price);
  price.textContent = formatPrice(item.price);

  const volume = requireElement(".card__volume", HTMLDataElement, card);
  if (item.volume === null) {
    volume.remove();
  } else {
    volume.value = String(item.volume);
    volume.textContent = formatQuantity(item.volume, volumeUnit(item.category));
  }

  const added = requireElement("time", HTMLTimeElement, card);
  added.dateTime = item.addedAt;
  added.textContent = formatDate(item.addedAt);

  return card;
}
