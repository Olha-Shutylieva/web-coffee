import { filterByQuery } from "./collection.js";
import { REQUEST_TIMEOUT_MS } from "./config.js";
import { items } from "./data.js";
import { delay } from "./delay.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { withTimeout } from "./latest-request.js";
import type { MenuService } from "./menu-service.js";
import { isItem, isReview, parseList, parseOne } from "./parse.js";
import { reviews } from "./reviews-data.js";
import type { Category, Item } from "./types/item.js";
import type { Review } from "./types/review.js";

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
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
  return {
    async getItems(signal?: AbortSignal): Promise<readonly Item[]> {
      return parseList(await respond(items, options, signal), isItem);
    },
    async getItem(id: string, signal?: AbortSignal): Promise<Item> {
      const found = items.find((item) => item.id === id);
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
      const found = items.filter((item) => item.category === category);
      return parseList(await respond(found, options, signal), isItem);
    },
    async searchItems(query: string, signal?: AbortSignal): Promise<readonly Item[]> {
      return parseList(await respond(filterByQuery(items, query), options, signal), isItem);
    },
    async getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]> {
      const found = reviews.filter((review) => review.itemId === itemId);
      return parseList(await respond(found, options, signal), isReview);
    },
  };
}

function pickDelay(options: MockOptions): number {
  const span = options.maxDelayMs - options.minDelayMs;
  if (span <= 0) {
    return options.minDelayMs;
  }
  return options.minDelayMs + Math.floor(options.random() * (span + 1));
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  const timed = signal === undefined
    ? AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    : withTimeout(signal, REQUEST_TIMEOUT_MS);
  await delay(pickDelay(options), timed);
  if (options.random() < options.failureRate) {
    throw new ServiceError("Сервіс тимчасово недоступний");
  }
  return JSON.stringify(body);
}
