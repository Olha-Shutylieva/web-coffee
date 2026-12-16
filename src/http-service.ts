import { normalize } from "./collection.js";
import { API_BASE_URL } from "./config.js";
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from "./errors.js";
import type { MenuService } from "./menu-service.js";
import { isItem, isReview, parseList, parseOne } from "./parse.js";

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

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: "application/json" },
      signal,
    });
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
    const text = await requestText(fetchFn, url, signal);
    return parseOrThrow(() => parseList(text, isValue));
  }

  return {
    getItems(signal) {
      return readList("items", {}, isItem, signal);
    },
    async getItem(id, signal) {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, signal);
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      return parseOrThrow(() => parseOne(text, isItem));
    },
    getItemsByCategory(category, signal) {
      return readList("items", { category }, isItem, signal);
    },
    searchItems(query, signal) {
      return readList("items", buildSearchParams(query), isItem, signal);
    },
    getReviews(itemId, signal) {
      return readList("reviews", { itemId }, isReview, signal);
    },
  };
}
