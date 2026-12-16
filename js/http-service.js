import { normalize } from "./collection.js";
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from "./config.js";
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from "./errors.js";
import { withTimeout } from "./latest-request.js";
import { isItem, isReview, parseList, parseOne } from "./parse.js";
import { retry } from "./retry.js";
const RETRY_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 500;
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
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
export async function requestText(fetchFn, url, signal) {
    let response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: "application/json" },
            signal,
        });
    }
    catch (error) {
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
function parseOrThrow(read) {
    try {
        return read();
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
function attemptSignal(signal) {
    if (signal === undefined) {
        return AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    }
    return withTimeout(signal, REQUEST_TIMEOUT_MS);
}
function run(operation, signal) {
    return retry(() => operation(attemptSignal(signal)), {
        attempts: RETRY_ATTEMPTS,
        baseDelayMs: RETRY_BASE_DELAY_MS,
        signal,
    });
}
export function createHttpService(baseUrl = API_BASE_URL, fetchFn = fetch) {
    async function readList(path, params, isValue, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, signal);
        return parseOrThrow(() => parseList(text, isValue));
    }
    return {
        getItems(signal) {
            return run((attempt) => readList("items", {}, isItem, attempt), signal);
        },
        getItem(id, signal) {
            return run(async (attempt) => {
                const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
                let text;
                try {
                    text = await requestText(fetchFn, url, attempt);
                }
                catch (error) {
                    if (error instanceof HttpError && error.status === 404) {
                        throw new NotFoundError(id);
                    }
                    throw error;
                }
                return parseOrThrow(() => parseOne(text, isItem));
            }, signal);
        },
        getItemsByCategory(category, signal) {
            return run((attempt) => readList("items", { category }, isItem, attempt), signal);
        },
        searchItems(query, signal) {
            return run((attempt) => readList("items", buildSearchParams(query), isItem, attempt), signal);
        },
        getReviews(itemId, signal) {
            return run((attempt) => readList("reviews", { itemId }, isReview, attempt), signal);
        },
    };
}
//# sourceMappingURL=http-service.js.map