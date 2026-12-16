import { isAbortError, NotFoundError } from "./errors.js";
import { loadDetails } from "./details-loader.js";
import { readItemId, renderDetails, type DetailsRegions } from "./details.js";
import { requireElement } from "./dom.js";
import { createMockService, readMockOptions } from "./mock-service.js";

const service = createMockService(readMockOptions(window.location.search));
const regions: DetailsRegions = {
  container: requireElement("#item", HTMLDivElement),
  crumb: requireElement("#crumb-current", HTMLAnchorElement),
  review: requireElement("#review", HTMLElement),
  status: requireElement("#details-status", HTMLParagraphElement),
  related: requireElement("#related", HTMLElement),
  relatedList: requireElement("#related-list", HTMLUListElement),
  template: requireElement("#card-template", HTMLTemplateElement),
  pageHref: document.baseURI,
};

const controller = new AbortController();
window.addEventListener("pagehide", () => {
  controller.abort();
});

const id = readItemId(window.location.search);
if (id === null) {
  renderDetails(regions, { status: "not-found" });
} else {
  void openDetails(id);
}

async function openDetails(itemId: string): Promise<void> {
  renderDetails(regions, { status: "loading" });
  const started = performance.now();
  try {
    const data = await loadDetails(service, itemId, controller.signal);
    logElapsed(started);
    renderDetails(regions, {
      status: "found",
      item: data.item,
      reviews: data.reviews,
      related: data.related,
    });
  } catch (error: unknown) {
    if (isAbortError(error) && controller.signal.aborted) {
      return;
    }
    logElapsed(started);
    if (error instanceof NotFoundError) {
      renderDetails(regions, { status: "not-found" });
      return;
    }
    console.error(error);
    renderDetails(regions, { status: "error" });
  }
}

function logElapsed(started: number): void {
  const elapsed = Math.round(performance.now() - started);
  console.log(`Завантаження сторінки деталей: ${elapsed} мс`);
}
