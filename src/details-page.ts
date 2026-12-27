import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { readItemId, type DetailsRegions } from "./details.js";
import { loadDetails } from "./details-loader.js";
import { renderDetailsState } from "./details-view.js";
import { requireElement } from "./dom.js";
import { isAbortError, NotFoundError } from "./errors.js";
import { bindReviewForm } from "./feedback.js";
import { describeError } from "./load-state.js";
import { showPageNotice } from "./notice.js";
import { bindCardActions, refreshFavoriteView, startShell } from "./shell.js";

startShell();
bindReviewForm();

showPageNotice(requireElement("#details-notice", HTMLParagraphElement));

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), pageUrl.search);
const relatedList = requireElement("#related-list", HTMLUListElement);
const regions: DetailsRegions = {
  container: requireElement("#item", HTMLDivElement),
  heading: requireElement("#item-title", HTMLHeadingElement),
  crumb: requireElement("#crumb-current", HTMLAnchorElement),
  review: requireElement("#review", HTMLElement),
  status: requireElement("#details-status", HTMLParagraphElement),
  related: requireElement("#related", HTMLElement),
  relatedList,
  template: requireElement("#card-template", HTMLTemplateElement),
  pageHref: document.baseURI,
};

bindCardActions(relatedList);

const controller = new AbortController();
window.addEventListener("pagehide", () => {
  controller.abort();
});

const id = readItemId(window.location.search);
if (id === null) {
  renderDetailsState(regions, { status: "not-found" }, () => undefined);
} else {
  void openDetails(id);
}

async function openDetails(itemId: string): Promise<void> {
  renderDetailsState(regions, { status: "loading" }, reload);
  try {
    const data = await loadDetails(service, itemId, controller.signal);
    renderDetailsState(
      regions,
      {
        status: "found",
        item: data.item,
        reviews: data.reviews,
        related: data.related,
      },
      reload,
    );
    refreshFavoriteView();
  } catch (error: unknown) {
    if (isAbortError(error) && controller.signal.aborted) {
      return;
    }
    if (error instanceof NotFoundError) {
      renderDetailsState(regions, { status: "not-found" }, reload);
      return;
    }
    console.error(error);
    const info = describeError(error);
    renderDetailsState(
      regions,
      {
        status: "error",
        message: info.message,
        canRetry: info.canRetry,
      },
      reload,
    );
  }

  function reload(): void {
    void openDetails(itemId);
  }
}
