import { describe, expect, it, vi } from "vitest";
import { HttpError, NetworkError, NotFoundError, ParseError } from "../src/errors.js";
import { createHttpService, type FetchFn } from "../src/http-service.js";
import { sampleItem } from "./helpers.js";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function requestUrl(input: Parameters<FetchFn>[0]): URL {
  if (input instanceof URL) {
    return input;
  }
  if (typeof input === "string") {
    return new URL(input);
  }
  return new URL(input.url);
}

describe("клієнт API", () => {
  it("повертає позицію після успішної відповіді", async () => {
    const fetchFn: FetchFn = () => Promise.resolve(jsonResponse(sampleItem()));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(service.getItem("c1")).resolves.toEqual(sampleItem());
  });

  it("перетворює 404 на помилку відсутності позиції", async () => {
    const fetchFn: FetchFn = () => Promise.resolve(jsonResponse({ error: "missing" }, 404));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(service.getItem("missing")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("перетворює збій мережі на NetworkError", async () => {
    const fetchFn: FetchFn = () => Promise.reject(new TypeError("failed"));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(service.getItem("c1")).rejects.toBeInstanceOf(NetworkError);
  });

  it("відхиляє некоректне тіло відповіді", async () => {
    const fetchFn: FetchFn = () => Promise.resolve(new Response("{broken", { status: 200 }));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(service.getItem("c1")).rejects.toBeInstanceOf(ParseError);
  });

  it("повторює запит після 503 і повертає успішну відповідь", async () => {
    vi.useFakeTimers();
    const fetchFn = vi.fn<FetchFn>();
    fetchFn
      .mockResolvedValueOnce(jsonResponse({ error: "busy" }, 503))
      .mockResolvedValueOnce(jsonResponse(sampleItem()));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    const pending = service.getItem("c1");
    await vi.runAllTimersAsync();
    await expect(pending).resolves.toEqual(sampleItem());
    expect(fetchFn).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it("не повторює запит після 400", async () => {
    const fetchFn: FetchFn = () => Promise.resolve(jsonResponse({ error: "bad" }, 400));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(service.getItem("c1")).rejects.toBeInstanceOf(HttpError);
  });

  it("читає список, категорію, пошук і сторінку", async () => {
    const fetchFn: FetchFn = (input) => {
      const url = requestUrl(input);
      if (url.searchParams.has("_page")) {
        return Promise.resolve(
          jsonResponse({
            first: 1,
            prev: null,
            pages: 1,
            items: 1,
            data: [sampleItem()],
          }),
        );
      }
      return Promise.resolve(jsonResponse([sampleItem()]));
    };
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(service.getItems()).resolves.toEqual([sampleItem()]);
    await expect(service.getItemsByCategory("coffee")).resolves.toEqual([sampleItem()]);
    await expect(service.searchItems("еспресо")).resolves.toEqual([sampleItem()]);
    await expect(service.searchItems("")).resolves.toEqual([sampleItem()]);
    await expect(
      service.getPage({ query: "", category: "all", sort: "title-asc", page: 1 }),
    ).resolves.toEqual({
      data: [sampleItem()],
      page: 1,
      pages: 1,
      total: 1,
    });
  });

  it("створює, оновлює і видаляє позицію", async () => {
    const fetchFn: FetchFn = () => Promise.resolve(jsonResponse(sampleItem()));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    const created = sampleItem();
    await expect(
      service.createItem({
        title: created.title,
        sku: created.sku,
        image: created.image,
        imageAlt: created.imageAlt,
        category: created.category,
        price: created.price,
        volume: created.volume,
        addedAt: created.addedAt,
        description: created.description,
        inStock: created.inStock,
        sizes: created.sizes,
      }),
    ).resolves.toEqual(created);
    await expect(service.updateItem("c1", { price: 50 })).resolves.toEqual(created);
    await expect(service.deleteItem("c1")).resolves.toEqual(created);
  });

  it("читає відгуки позиції", async () => {
    const review = {
      id: "r1",
      itemId: "c1",
      authorName: "Оля",
      rating: 5,
      comment: "Смачно",
      createdAt: "2026-03-01",
    };
    const fetchFn: FetchFn = () => Promise.resolve(jsonResponse([review]));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(service.getReviews("c1")).resolves.toEqual([review]);
  });

  it("відхиляє сторінку з некоректним тілом", async () => {
    const fetchFn: FetchFn = () => Promise.resolve(jsonResponse({ data: [] }));
    const service = createHttpService("http://localhost:3000/", fetchFn);
    await expect(
      service.getPage({ query: "", category: "all", sort: "title-asc", page: 1 }),
    ).rejects.toBeInstanceOf(ParseError);
  });
});
