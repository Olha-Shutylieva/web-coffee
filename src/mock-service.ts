import { applyFilters, filterByQuery } from "./collection.js";
import { REQUEST_TIMEOUT_MS } from "./config.js";
import { items } from "./data.js";
import { delay } from "./delay.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { withTimeout } from "./latest-request.js";
import type { MenuService } from "./menu-service.js";
import { paginate } from "./paginate.js";
import { isItem, isRecord, isReview, parseList, parseOne } from "./parse.js";
import { reviews } from "./reviews-data.js";
import { PER_PAGE, type CatalogQuery, type Page } from "./types/catalog-query.js";
import type { Category, Item, NewItem } from "./types/item.js";
import type { MenuItemPatch } from "./types/menu-item-patch.js";
import type { Review } from "./types/review.js";

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
  createId?: () => string;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  let minDelayMs = DEFAULT_MOCK_OPTIONS.minDelayMs;
  let maxDelayMs = DEFAULT_MOCK_OPTIONS.maxDelayMs;
  let failureRate = DEFAULT_MOCK_OPTIONS.failureRate;

  const delayRaw = params.get("delay");
  if (delayRaw !== null && delayRaw.trim() !== "") {
    const delayMs = Number(delayRaw);
    if (Number.isFinite(delayMs) && delayMs >= 0) {
      minDelayMs = delayMs;
      maxDelayMs = delayMs;
    }
  }

  const rateRaw = params.get("failureRate");
  if (rateRaw !== null && rateRaw.trim() !== "") {
    const rate = Number(rateRaw);
    if (Number.isFinite(rate) && rate >= 0 && rate <= 1) {
      failureRate = rate;
    }
  }

  return {
    minDelayMs,
    maxDelayMs,
    failureRate,
    random: Math.random,
  };
}

export function createMockService(options: MockOptions = DEFAULT_MOCK_OPTIONS): MenuService {
  const store = cloneItems(items);
  const createId = options.createId ?? defaultCreateId;

  return {
    async getItems(signal?: AbortSignal): Promise<readonly Item[]> {
      return parseList(await respond(store, options, signal), isItem);
    },
    async getItem(id: string, signal?: AbortSignal): Promise<Item> {
      const found = store.find((item) => item.id === id);
      if (found === undefined) {
        await respond(null, options, signal);
        throw new NotFoundError(id);
      }
      return parseOne(await respond(found, options, signal), isItem);
    },
    async getItemsByCategory(
      category: Category,
      signal?: AbortSignal,
    ): Promise<readonly Item[]> {
      const found = store.filter((item) => item.category === category);
      return parseList(await respond(found, options, signal), isItem);
    },
    async searchItems(query: string, signal?: AbortSignal): Promise<readonly Item[]> {
      return parseList(await respond(filterByQuery(store, query), options, signal), isItem);
    },
    async getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Item>> {
      const page = paginate(applyFilters(store, query), query.page, PER_PAGE);
      return parsePage(await respond(page, options, signal));
    },
    async createItem(item: NewItem, signal?: AbortSignal): Promise<Item> {
      await prepare(options, signal);
      const created: Item = { ...item, id: createId() };
      store.push(created);
      return parseOne(JSON.stringify(created), isItem);
    },
    async updateItem(id: string, patch: MenuItemPatch, signal?: AbortSignal): Promise<Item> {
      await prepare(options, signal);
      const index = store.findIndex((item) => item.id === id);
      const current = store[index];
      if (current === undefined) {
        throw new NotFoundError(id);
      }
      const updated: Item = { ...current, ...patch, id: current.id };
      store[index] = updated;
      return parseOne(JSON.stringify(updated), isItem);
    },
    async deleteItem(id: string, signal?: AbortSignal): Promise<Item> {
      await prepare(options, signal);
      const index = store.findIndex((item) => item.id === id);
      const current = store[index];
      if (current === undefined) {
        throw new NotFoundError(id);
      }
      store.splice(index, 1);
      return parseOne(JSON.stringify(current), isItem);
    },
    async getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]> {
      const found = reviews.filter((review) => review.itemId === itemId);
      return parseList(await respond(found, options, signal), isReview);
    },
  };
}

function defaultCreateId(): string {
  return crypto.randomUUID();
}

function cloneItems(source: readonly Item[]): Item[] {
  const parsed: unknown = JSON.parse(JSON.stringify(source));
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(isItem);
}

function parsePage(json: string): Page<Item> {
  const data: unknown = JSON.parse(json);
  if (!isRecord(data) || !Array.isArray(data.data)) {
    throw new ServiceError("Відповідь сервісу має неочікувану форму");
  }
  if (typeof data.page !== "number" || typeof data.pages !== "number" || typeof data.total !== "number") {
    throw new ServiceError("Відповідь сервісу має неочікувану форму");
  }
  return {
    data: data.data.filter(isItem),
    page: data.page,
    pages: data.pages,
    total: data.total,
  };
}

function pickDelay(options: MockOptions): number {
  const span = options.maxDelayMs - options.minDelayMs;
  if (span <= 0) {
    return options.minDelayMs;
  }
  return options.minDelayMs + Math.floor(options.random() * (span + 1));
}

async function prepare(options: MockOptions, signal?: AbortSignal): Promise<void> {
  const timed = signal === undefined
    ? AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    : withTimeout(signal, REQUEST_TIMEOUT_MS);
  await delay(pickDelay(options), timed);
  if (options.random() < options.failureRate) {
    throw new ServiceError("Сервіс тимчасово недоступний");
  }
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await prepare(options, signal);
  return JSON.stringify(body);
}
