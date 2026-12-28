import { createCard } from "./card.js";
import {
  SQUARE_SIZES,
  SQUARE_WIDTHS,
  WIDE_SIZES,
  WIDE_WIDTHS,
  buildCropPath,
  buildCropSrcset,
} from "./images.js";
import {
  formatAvailability,
  formatCategory,
  formatDate,
  formatPrice,
  formatQuantity,
  volumeUnit,
} from "./format.js";
import { detailsItemDescription, updateDetailsMetadata } from "./page-meta.js";
import { setTransitionName } from "./motion.js";
import { assignSafeHref, assignSafeSrc, toSafeSrcset } from "./safe-url.js";
import { applyItemJsonLd } from "./structured-data.js";
import type { Item, Portion } from "./types/item.js";
import type { Review } from "./types/review.js";

export function readItemId(search: string): string | null {
  const value = new URLSearchParams(search).get("id");
  if (value === null) {
    return null;
  }
  const id = value.trim();
  return id === "" ? null : id;
}

export interface DetailsRegions {
  container: HTMLElement;
  heading: HTMLElement;
  crumb: HTMLElement;
  review: HTMLElement;
  status: HTMLElement;
  related: HTMLElement;
  relatedList: HTMLElement;
  template: HTMLTemplateElement;
  pageHref: string;
}

export type DetailsContent =
  | { status: "loading" }
  | { status: "found"; item: Item; reviews: readonly Review[] | null; related: readonly Item[] }
  | { status: "not-found" }
  | { status: "error"; message: string; canRetry: boolean };

export function renderDetails(regions: DetailsRegions, content: DetailsContent): void {
  switch (content.status) {
    case "loading":
      showStatus(regions, "Завантаження…");
      regions.review.hidden = false;
      regions.related.hidden = false;
      regions.container.setAttribute("aria-busy", "true");
      regions.container.replaceChildren();
      applyItemJsonLd(null);
      regions.heading.textContent = "Завантаження позиції";
      updateDetailsMetadata(
        "Завантаження… – Кав'ярня",
        "Завантаження позиції меню кав'ярні.",
        "details.html",
      );
      regions.crumb.textContent = "Завантаження…";
      break;
    case "found":
      hideStatus(regions);
      regions.container.removeAttribute("aria-busy");
      regions.review.hidden = false;
      regions.related.hidden = false;
      regions.heading.textContent = content.item.title;
      updateDetailsMetadata(
        `${content.item.title} – Кав'ярня`,
        detailsItemDescription(content.item),
        `details.html?id=${encodeURIComponent(content.item.id)}`,
      );
      regions.crumb.textContent = content.item.title;
      regions.container.replaceChildren(createItemView(content.item, content.reviews));
      applyItemJsonLd(content.item);
      renderRelated(regions, content.related);
      break;
    case "not-found":
      hideStatus(regions);
      regions.container.removeAttribute("aria-busy");
      regions.review.hidden = true;
      regions.related.hidden = true;
      applyItemJsonLd(null);
      regions.heading.textContent = "Позицію не знайдено";
      updateDetailsMetadata(
        "Позицію не знайдено – Кав'ярня",
        "Позицію меню кав'ярні не знайдено. Поверніться до каталогу й оберіть інший напій або десерт.",
        "details.html",
      );
      regions.crumb.textContent = "Позицію не знайдено";
      regions.container.replaceChildren(createNotFound());
      break;
    case "error":
      hideStatus(regions);
      regions.container.removeAttribute("aria-busy");
      regions.review.hidden = true;
      regions.related.hidden = true;
      applyItemJsonLd(null);
      regions.heading.textContent = "Не вдалося завантажити позицію";
      updateDetailsMetadata(
        "Не вдалося завантажити позицію – Кав'ярня",
        "Не вдалося завантажити позицію меню кав'ярні. Спробуйте ще раз або поверніться до каталогу.",
        "details.html",
      );
      regions.crumb.textContent = "Помилка";
      regions.container.replaceChildren(createFailure(content.message, content.canRetry));
      break;
    default: {
      const unreachable: never = content;
      throw new Error(`Невідомий стан сторінки деталей ${String(unreachable)}`);
    }
  }
}

function showStatus(regions: DetailsRegions, message: string): void {
  regions.status.hidden = false;
  regions.status.textContent = message;
}

function hideStatus(regions: DetailsRegions): void {
  regions.status.hidden = true;
  regions.status.textContent = "";
}

function renderRelated(regions: DetailsRegions, related: readonly Item[]): void {
  const cards = related.slice(0, 3).map((item, index) => {
    const entry = document.createElement("li");
    entry.className = "catalog__item related__item";
    entry.append(createCard(item, regions.template, regions.pageHref, index, false));
    return entry;
  });
  regions.related.hidden = cards.length === 0;
  regions.relatedList.replaceChildren(...cards);
}

function createNotFound(): HTMLElement {
  const article = document.createElement("article");
  article.className = "item";

  const message = document.createElement("p");
  message.textContent = "Позицію не знайдено. Перевірте адресу або поверніться до каталогу.";

  const back = document.createElement("p");
  const link = document.createElement("a");
  assignSafeHref(link, "index.html");
  link.textContent = "Назад до меню";
  back.append(link);

  article.append(message, back);
  return article;
}

function createItemView(item: Item, reviews: readonly Review[] | null): HTMLElement {
  const article = document.createElement("article");
  article.className = "item";

  const layout = document.createElement("div");
  layout.className = "item-layout";
  layout.append(createPhoto(item), createSpecs(item));

  article.append(
    createToc(),
    layout,
    createDescription(item),
    createPortions(item),
    createReviews(reviews),
    createBackLink(),
  );
  return article;
}

function createToc(): HTMLElement {
  const nav = document.createElement("nav");
  nav.className = "toc";
  nav.setAttribute("aria-label", "На цій сторінці");

  const heading = document.createElement("h2");
  heading.textContent = "На цій сторінці";

  const list = document.createElement("ul");
  list.className = "toc__list";
  const links = [
    ["#photo", "Фото"],
    ["#specs", "Характеристики"],
    ["#description", "Опис"],
    ["#portions", "Порції та ціни"],
    ["#guest-reviews", "Відгуки"],
    ["#related", "Схожі позиції"],
    ["#review", "Відгук"],
  ] as const;
  for (const [href, label] of links) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    assignSafeHref(link, href);
    link.textContent = label;
    item.append(link);
    list.append(item);
  }

  nav.append(heading, list);
  return nav;
}

function createPhoto(item: Item): HTMLElement {
  const section = document.createElement("section");
  section.className = "item-photo";
  section.id = "photo";
  section.setAttribute("aria-labelledby", "photo-title");

  const heading = document.createElement("h2");
  heading.id = "photo-title";
  heading.textContent = "Фото";

  const figure = document.createElement("figure");
  const picture = document.createElement("picture");

  const wide = document.createElement("source");
  wide.media = "(width >= 40rem)";
  wide.type = "image/webp";
  wide.srcset = toSafeSrcset(buildCropSrcset(item.id, "wide", WIDE_WIDTHS));
  wide.sizes = WIDE_SIZES;
  wide.width = 960;
  wide.height = 540;

  const square = document.createElement("source");
  square.type = "image/webp";
  square.srcset = toSafeSrcset(buildCropSrcset(item.id, "square", SQUARE_WIDTHS));
  square.sizes = SQUARE_SIZES;
  square.width = 480;
  square.height = 480;

  const image = document.createElement("img");
  assignSafeSrc(image, buildCropPath(item.id, "square", 480));
  image.alt = item.imageAlt;
  image.width = 480;
  image.height = 480;
  image.fetchPriority = "high";
  setTransitionName(image, item.id);

  picture.append(wide, square, image);
  const caption = document.createElement("figcaption");
  caption.textContent = item.imageAlt;
  figure.append(picture, caption);

  section.append(heading, figure);
  return section;
}

function createSpecs(item: Item): HTMLElement {
  const section = document.createElement("section");
  section.className = "item-specs";
  section.id = "specs";
  section.setAttribute("aria-labelledby", "specs-title");

  const heading = document.createElement("h2");
  heading.id = "specs-title";
  heading.textContent = "Характеристики";

  const list = document.createElement("dl");
  list.className = "specs";
  list.append(
    createPair("Категорія", textValue(formatCategory(item.category))),
    createPair("Артикул", textValue(item.sku)),
    createPair("Ціна", dataValue(item.price, formatPrice(item.price))),
  );

  if (item.volume !== null) {
    list.append(
      createPair(
        "Об'єм",
        dataValue(item.volume, formatQuantity(item.volume, volumeUnit(item.category))),
      ),
    );
  }

  const added = document.createElement("time");
  added.dateTime = item.addedAt;
  added.textContent = formatDate(item.addedAt);
  list.append(createPair("Дата додавання", added));

  const status = document.createElement("span");
  status.className = item.inStock ? "status status--available" : "status status--unavailable";
  status.textContent = formatAvailability(item.inStock);
  list.append(createPair("Наявність", status));

  section.append(heading, list);
  return section;
}

function createDescription(item: Item): HTMLElement {
  const section = document.createElement("section");
  section.id = "description";
  section.setAttribute("aria-labelledby", "description-title");

  const heading = document.createElement("h2");
  heading.id = "description-title";
  heading.textContent = "Опис";

  const paragraph = document.createElement("p");
  paragraph.textContent = item.description;

  section.append(heading, paragraph);
  return section;
}

function createPortions(item: Item): HTMLElement {
  const section = document.createElement("section");
  section.id = "portions";
  section.setAttribute("aria-labelledby", "portions-title");

  const heading = document.createElement("h2");
  heading.id = "portions-title";
  heading.textContent = "Порції та ціни";

  const scroll = document.createElement("div");
  scroll.className = "table-scroll";

  const table = document.createElement("table");
  table.className = "data-table";

  const caption = document.createElement("caption");
  caption.textContent = `Порції «${item.title}» в меню кав'ярні`;

  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  const columns = ["Порція", "Об'єм", "Ціна", "Калорійність"];
  columns.forEach((label, index) => {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    if (index > 0) {
      cell.className = "data-table__number";
    }
    headRow.append(cell);
  });
  head.append(headRow);

  const body = document.createElement("tbody");
  for (const size of item.sizes) {
    body.append(createSizeRow(size));
  }

  table.append(caption, head, body);
  scroll.append(table);
  section.append(heading, scroll);
  return section;
}

function createSizeRow(size: Portion): HTMLTableRowElement {
  const row = document.createElement("tr");

  const name = document.createElement("th");
  name.scope = "row";
  name.textContent = size.name;

  const volume = document.createElement("td");
  volume.className = "data-table__number";
  volume.textContent = formatQuantity(size.volume, size.unit);

  const price = document.createElement("td");
  price.className = "data-table__number";
  price.textContent = formatPrice(size.price);

  const calories = document.createElement("td");
  calories.className = "data-table__number";
  calories.textContent = formatQuantity(size.calories, "ккал");

  row.append(name, volume, price, calories);
  return row;
}

function createReviews(reviews: readonly Review[] | null): HTMLElement {
  const section = document.createElement("section");
  section.id = "guest-reviews";
  section.setAttribute("aria-labelledby", "guest-reviews-title");

  const heading = document.createElement("h2");
  heading.id = "guest-reviews-title";
  heading.textContent = "Відгуки";
  section.append(heading);

  if (reviews === null) {
    const message = document.createElement("p");
    message.textContent = "Відгуки тимчасово недоступні";
    section.append(message);
    return section;
  }
  if (reviews.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Відгуків поки немає";
    section.append(message);
    return section;
  }

  const list = document.createElement("ul");
  list.className = "guest-reviews";
  for (const review of reviews) {
    list.append(createReview(review));
  }
  section.append(list);
  return section;
}

function createReview(review: Review): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "guest-reviews__item";

  const author = document.createElement("p");
  author.className = "guest-reviews__author";
  const name = review.authorName.trim() === "" ? "Гість" : review.authorName;
  author.textContent = `${name}, оцінка ${String(review.rating)} із 5`;

  const comment = document.createElement("p");
  comment.textContent = review.comment;

  const date = document.createElement("p");
  const time = document.createElement("time");
  time.dateTime = review.createdAt;
  time.textContent = formatDate(review.createdAt);
  date.append(time);

  item.append(author, comment, date);
  return item;
}

function createFailure(message: string, canRetry: boolean): HTMLElement {
  const article = document.createElement("article");
  article.className = "item";

  const text = document.createElement("p");
  text.textContent = message;

  article.append(text);
  if (canRetry) {
    const actions = document.createElement("p");
    const retry = document.createElement("button");
    retry.className = "button button--secondary";
    retry.type = "button";
    retry.dataset.action = "retry";
    retry.textContent = "Спробувати ще раз";
    actions.append(retry);
    article.append(actions);
  }
  article.append(createBackLink());
  return article;
}

function createBackLink(): HTMLParagraphElement {
  const paragraph = document.createElement("p");
  const link = document.createElement("a");
  assignSafeHref(link, "index.html");
  link.textContent = "Назад до меню";
  paragraph.append(link);
  return paragraph;
}

function createPair(term: string, value: Node): HTMLDivElement {
  const pair = document.createElement("div");
  pair.className = "specs__pair";

  const name = document.createElement("dt");
  name.className = "specs__term";
  name.textContent = term;

  const description = document.createElement("dd");
  description.className = "specs__value";
  description.append(value);

  pair.append(name, description);
  return pair;
}

function textValue(text: string): HTMLSpanElement {
  const span = document.createElement("span");
  span.textContent = text;
  return span;
}

function dataValue(value: number, text: string): HTMLDataElement {
  const data = document.createElement("data");
  data.value = String(value);
  data.textContent = text;
  return data;
}
