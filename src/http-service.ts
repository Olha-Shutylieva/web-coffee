import { buildCatalogParams } from "./catalog-query.js";
import { normalize } from "./collection.js";
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from "./config.js";
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from "./errors.js";
import { withTimeout } from "./latest-request.js";
import type { MenuService } from "./menu-service.js";
import { isItem, isReview, parseList, parseOne, parsePageResponse } from "./parse.js";
import { retry } from "./retry.js";
import { PER_PAGE, type CatalogQuery, type Page } from "./types/catalog-query.js";
import type { Item, NewItem } from "./types/item.js";
import type { MenuItemPatch } from "./types/menu-item-patch.js";

const RETRY_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 500;

export type FetchFn = (
  input: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1],
) => ReturnType<typeof fetch>;

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === "") {
    return {};
  }
  const where = {
    or: [
      { title: { contains: needle } },
      { description: { contains: needle } },
    ],
  };
  return { _where: JSON.stringify(where) };
}

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export function createRequestInit(
  method: HttpMethod,
  body: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers["Content-Type"] = "application/json";
  return { method, headers, body: JSON.stringify(body), signal };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init: RequestInit,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }
  if (!response.ok) {
    throw new HttpError(response.status, url.pathname);
  }
  return response.text();
}

function parseOrThrow<T>(read: () => T): T {
  try {
    return read();
  } catch (error) {
    throw new ParseError({ cause: error });
  }
}

function attemptSignal(signal?: AbortSignal): AbortSignal {
  if (signal === undefined) {
    return AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  }
  return withTimeout(signal, REQUEST_TIMEOUT_MS);
}

function run<T>(
  operation: (signal?: AbortSignal) => Promise<T>,
  signal?: AbortSignal,
): Promise<T> {
  return retry(
    () => operation(attemptSignal(signal)),
    {
      attempts: RETRY_ATTEMPTS,
      baseDelayMs: RETRY_BASE_DELAY_MS,
      signal,
    },
  );
}

export function createHttpService(
  baseUrl: string = API_BASE_URL,
  fetchFn: FetchFn = fetch,
): MenuService {
  async function readList<T>(
    path: string,
    params: Record<string, string>,
    isValue: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<readonly T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(fetchFn, url, createRequestInit("GET", undefined, signal));
    return parseOrThrow(() => parseList(text, isValue));
  }

  function readOne(id: string, signal?: AbortSignal): Promise<Item> {
    const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
    return readBody(url, createRequestInit("GET", undefined, signal), id);
  }

  async function readBody(url: URL, init: RequestInit, id: string): Promise<Item> {
    let text: string;
    try {
      text = await requestText(fetchFn, url, init);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        throw new NotFoundError(id);
      }
      throw error;
    }
    return parseOrThrow(() => parseOne(text, isItem));
  }

  async function readPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Item>> {
    const url = buildUrl(baseUrl, "items", buildCatalogParams(query, PER_PAGE));
    const text = await requestText(fetchFn, url, createRequestInit("GET", undefined, signal));
    const page = parsePageResponse(text);
    if (page === null) {
      throw new ParseError();
    }
    return page;
  }

  function writeItem(
    method: HttpMethod,
    path: string,
    body: NewItem | MenuItemPatch | undefined,
    signal?: AbortSignal,
    id = "",
  ): Promise<Item> {
    const timed = signal === undefined
      ? AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      : withTimeout(signal, REQUEST_TIMEOUT_MS);
    const url = buildUrl(baseUrl, path);
    return readBody(url, createRequestInit(method, body, timed), id);
  }

  function changeItem(
    method: HttpMethod,
    id: string,
    body: MenuItemPatch | undefined,
    signal?: AbortSignal,
  ): Promise<Item> {
    return writeItem(method, `items/${encodeURIComponent(id)}`, body, signal, id);
  }

  return {
    getItems(signal) {
      return run((attempt) => readList("items", {}, isItem, attempt), signal);
    },
    getItem(id, signal) {
      return run((attempt) => readOne(id, attempt), signal);
    },
    getItemsByCategory(category, signal) {
      return run(
        (attempt) => readList("items", { category }, isItem, attempt),
        signal,
      );
    },
    searchItems(query, signal) {
      return run(
        (attempt) => readList("items", buildSearchParams(query), isItem, attempt),
        signal,
      );
    },
    getPage(query, signal) {
      return run((attempt) => readPage(query, attempt), signal);
    },
    createItem(item, signal) {
      return writeItem("POST", "items", item, signal);
    },
    updateItem(id, patch, signal) {
      return changeItem("PATCH", id, patch, signal);
    },
    deleteItem(id, signal) {
      return changeItem("DELETE", id, undefined, signal);
    },
    getReviews(itemId, signal) {
      return run(
        (attempt) => readList("reviews", { itemId }, isReview, attempt),
        signal,
      );
    },
  };
}
